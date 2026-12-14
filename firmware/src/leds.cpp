#include "leds.h"
#include "effects.h"
#include "show.h"
#include "ddp.h"
#include <Adafruit_NeoPixel.h>
#include <LittleFS.h>
#include <math.h>

// Strings are sent at the same time, one RMT channel each (the LEDs take ~30 us each to send, so with
// several strings this is what sets the frame rate). Build with -DESPECTACLE_SERIAL_OUTPUT to send them one
// after another through Adafruit_NeoPixel instead.
#if defined(ESP_PLATFORM) && !defined(ESPECTACLE_SERIAL_OUTPUT)
#define PARALLEL_OUTPUT 1
#include "driver/rmt.h"
#include "soc/soc_caps.h"
#endif

#define FRAME_MS        16      // ~60 fps target (fewer when the strings take longer than this to send)
#define SCAN_TIMEOUT_MS 600000  // leave scan mode if the app goes quiet for 10 minutes
#define POS_MAGIC       0x34474C54UL   // "TLG4"

struct PosHeader {
  uint32_t magic;
  uint16_t count;
  uint16_t reserved;
  uint32_t baseIndex;
  uint32_t geoId;
};

static Adafruit_NeoPixel *strips[MAX_STRINGS];
static bool      isRgbw[MAX_STRINGS];
static uint16_t  total = 0;
static Geo      *geo = nullptr;
static uint8_t  *fb = nullptr;         // total * 3, RGB after gamma
static bool      mapped = false;
static uint32_t  baseIdx = 0;
static uint32_t  geoId = 0;
static FxCtx     zoneCtx[MAX_ZONES];
static FxCtx     ownCtx[MAX_ZONES];       // props with their own look (zoneLooks), when no show is playing
static uint32_t  ownMask = 0;             // ... which zones those are, this frame

// The message overlay (ledsMessage): one picture per plant.
static struct {
  bool     on;
  char     text[STATE_TEXT_BYTES];
  uint32_t color;
  uint8_t  scale;
  uint64_t start, until;
  uint32_t mask;
  int16_t  box[MAX_ZONES][4];
} msg;
static FxCtx   msgCtx;
static TextFit msgFit[MAX_ZONES];

static uint8_t   lut[256];
static int       lutBri = -1;
static uint32_t  lastFrame = 0;
static bool      darkShown = false;

static bool      scanning = false;
static uint32_t  scanLast = 0;
#define SCAN_LIT 4                     // LEDs lit at once while scanning (colour scans: one per colour)
static int       soloString[SCAN_LIT], soloIndex[SCAN_LIT];
static uint8_t   soloCount = 0;
static uint32_t  identifyUntil = 0;

// Adafruit_NeoPixel's type is the byte position of each colour: (W << 6) | (R << 4) | (G << 2) | B, with
// W = R for 3-channel strips (that's how NEO_GRB, NEO_WBRG... are defined), so any order can be built.
static neoPixelType orderType(const char *o) {
  if (!validOrder(o)) return NEO_GRB;
  auto at = [&](char c) { return (neoPixelType)(strchr(o, c) - o); };
  neoPixelType r = at('R'), g = at('G'), b = at('B'), w = strlen(o) == 4 ? at('W') : r;
  return (w << 6) | (r << 4) | (g << 2) | b;
}

#ifdef PARALLEL_OUTPUT
#ifdef SOC_RMT_TX_CANDIDATES_PER_GROUP
#define TX_CHANNELS SOC_RMT_TX_CANDIDATES_PER_GROUP     // 8 on ESP32, 4 on S2/S3
#else
#define TX_CHANNELS 4
#endif
static rmt_channel_t rmtCh[MAX_STRINGS];
static bool          rmtOn[MAX_STRINGS];
static uint8_t       rmtPin[MAX_STRINGS];
static uint32_t      lastSentUs = 0;
// Each string's 0 and 1 bits as RMT pulses: highs of 400 / 800 ns, lows filling the bit at the string's speed.
static rmt_item32_t  rmtBit[MAX_STRINGS][2];

// Turns pixel bytes into RMT pulses as the channel needs them (called from the RMT interrupt).
static void IRAM_ATTR rmtAdapter(const void *src, rmt_item32_t *dest, size_t srcSize, size_t wanted,
                                 size_t *translated, size_t *items) {
  if (!src || !dest) { *translated = 0; *items = 0; return; }
  void *ctx = nullptr;
  rmt_translator_get_context(items, &ctx);
  const rmt_item32_t *bits = ctx ? (const rmt_item32_t *)ctx : rmtBit[0];
  rmt_item32_t bit0 = bits[0], bit1 = bits[1];
  const uint8_t *p = (const uint8_t *)src;
  size_t size = 0, num = 0;
  while (size < srcSize && num < wanted) {
    for (int i = 7; i >= 0; i--) { dest->val = (*p >> i) & 1 ? bit1.val : bit0.val; dest++; }
    num += 8; size++; p++;
  }
  *translated = size; *items = num;
}

static void outputStop() {
  for (int s = 0; s < MAX_STRINGS; s++) {
    if (!rmtOn[s]) continue;
    rmt_wait_tx_done(rmtCh[s], pdMS_TO_TICKS(200));
    rmt_driver_uninstall(rmtCh[s]);
    pinMatrixOutDetach(rmtPin[s], false, false);         // give the pin back, held low
    pinMode(rmtPin[s], OUTPUT);
    digitalWrite(rmtPin[s], LOW);
    rmtOn[s] = false;
  }
}

static void outputStart() {
  int n = cfg.nStrings;
  if (n <= 0) return;
  // Share out the RMT memory: more per string means more tolerance of interrupt delays (WiFi).
  int blocks = TX_CHANNELS / n;
  if (blocks < 1) blocks = 1;
  if (blocks > 4) blocks = 4;
  for (int s = 0; s < n && s < MAX_STRINGS; s++) {
    if (!strips[s]) continue;
    rmt_channel_t ch = (rmt_channel_t)(s * blocks);
    rmt_config_t c;
    memset(&c, 0, sizeof(c));                             // (not RMT_DEFAULT_CONFIG_TX: C designated initialisers)
    c.rmt_mode = RMT_MODE_TX;
    c.channel = ch;
    c.gpio_num = (gpio_num_t)cfg.strings[s].pin;
    c.clk_div = 2;                                        // 40 MHz: 25 ns ticks
    c.mem_block_num = blocks;
    c.tx_config.idle_level = RMT_IDLE_LEVEL_LOW;
    c.tx_config.idle_output_en = true;
    if (rmt_config(&c) != ESP_OK || rmt_driver_install(ch, 0, 0) != ESP_OK) continue;
    rmt_translator_init(ch, rmtAdapter);
    uint32_t hz = 0;
    rmt_get_counter_clock(ch, &hz);
    float r = hz / 1e9f;
    float bitNs = 1e6f / stringKhz(cfg.strings[s]);        // 1250 ns at 800 kHz, ~1540 ns at 650
    rmt_item32_t &b0 = rmtBit[s][0], &b1 = rmtBit[s][1];
    b0.duration0 = r * 400; b0.level0 = 1; b0.duration1 = r * (bitNs - 400); b0.level1 = 0;
    b1.duration0 = r * 800; b1.level0 = 1; b1.duration1 = r * (bitNs - 800); b1.level1 = 0;
    rmt_translator_set_context(ch, rmtBit[s]);
    rmtCh[s] = ch; rmtPin[s] = cfg.strings[s].pin; rmtOn[s] = true;
  }
}

// Sends the strings in `mask` together and waits until they have all gone.
static void transmit(uint8_t mask) {
  while ((uint32_t)(micros() - lastSentUs) < 300) {}      // latch gap after the previous frame
  bool sent[MAX_STRINGS] = {};
  for (int s = 0; s < MAX_STRINGS; s++) {
    if (!(mask & (1 << s)) || !rmtOn[s] || !strips[s]) continue;
    size_t bytes = (size_t)strips[s]->numPixels() * (isRgbw[s] ? 4 : 3);
    sent[s] = rmt_write_sample(rmtCh[s], strips[s]->getPixels(), bytes, false) == ESP_OK;
  }
  for (int s = 0; s < MAX_STRINGS; s++) if (sent[s]) rmt_wait_tx_done(rmtCh[s], pdMS_TO_TICKS(200));
  lastSentUs = micros();
}
#else
static void outputStop() {}
static void outputStart() {}
static void transmit(uint8_t mask) {
  for (int s = 0; s < MAX_STRINGS; s++) if ((mask & (1 << s)) && strips[s]) strips[s]->show();
}
#endif

static void showAll() { transmit(0xFF); }
static void clearAll() {
  for (int s = 0; s < cfg.nStrings; s++) if (strips[s]) strips[s]->clear();
}

// With no 3D map yet, pretend the wire is wound up a cone so that the
// spatial effects still do something sensible.
static void synthGeo() {
  const float H = 1800.0f, s = 2048.0f / (H * 0.5f);
  const float maxD = sqrtf(550.0f * 550.0f + (H * 0.5f) * (H * 0.5f));
  for (uint16_t i = 0; i < total; i++) {
    float f = total > 1 ? (float)i / (float)(total - 1) : 0;
    float r = 50.0f + (1.0f - f) * 500.0f;
    float a = i * (6.2831853f / 30.0f);
    float x = cosf(a) * r, y = f * H - H * 0.5f, z = sinf(a) * r;
    Geo &g = geo[i];
    g.x = (int16_t)(x * s); g.y = (int16_t)(y * s); g.z = (int16_t)(z * s);
    g.h = (uint16_t)(f * 65535.0f);
    g.ang = (uint16_t)(((uint32_t)i * 65536UL / 30UL) & 0xFFFF);
    g.rad = (uint16_t)(r / 550.0f * 65535.0f);
    g.d3 = (uint16_t)(sqrtf(x * x + y * y + z * z) / maxD * 65535.0f);
    g.zone = 0; g.pad = 0;
  }
  baseIdx = 0;
  geoId = 0;
  mapped = false;
}

static bool loadPositions() {
  File f = LittleFS.open("/pos.bin", "r");
  if (!f) return false;
  PosHeader hd;
  bool ok = f.read((uint8_t *)&hd, sizeof(hd)) == sizeof(hd) && hd.magic == POS_MAGIC && hd.count == total;
  if (ok) {
    size_t n = (size_t)total * sizeof(Geo);
    ok = f.read((uint8_t *)geo, n) == n &&
         f.read((uint8_t *)zoneFrames, sizeof(zoneFrames)) == sizeof(zoneFrames);
  }
  f.close();
  if (!ok) return false;
  baseIdx = hd.baseIndex;
  geoId = hd.geoId;
  mapped = true;
  return true;
}

void ledsBegin() {
  for (int s = 0; s < MAX_STRINGS; s++) if (strips[s]) strips[s]->clear();
  transmit(0xFF);                 // blank the old strings
  outputStop();
  for (int s = 0; s < MAX_STRINGS; s++) { delete strips[s]; strips[s] = nullptr; }
  free(geo); free(fb);
  geo = nullptr; fb = nullptr;

  total = 0;
  for (int s = 0; s < cfg.nStrings; s++) {
    const StringCfg &c = cfg.strings[s];
    isRgbw[s] = strlen(c.order) == 4;
    strips[s] = new Adafruit_NeoPixel(c.count, c.pin, orderType(c.order) + NEO_KHZ800);
    strips[s]->begin();
    strips[s]->clear();
    total += c.count;
  }
  outputStart();
  showAll();
  if (total) {
    geo = (Geo *)calloc(total, sizeof(Geo));
    fb = (uint8_t *)calloc((size_t)total * 3, 1);
    if (!geo || !fb) {            // out of memory: run dark rather than crash
      free(geo); free(fb);
      geo = nullptr; fb = nullptr; total = 0;
    }
  }
  scanning = false; soloCount = 0; darkShown = false;
  if (total && !loadPositions()) synthGeo();
}

uint16_t ledsTotal() { return total; }
bool     ledsMapped() { return mapped; }

static void rebuildLut() {
  lutBri = st.bri;
  for (int i = 0; i < 256; i++) {
    float v = powf(i / 255.0f, 2.2f) * st.bri;
    lut[i] = (uint8_t)(v + 0.5f);
  }
}

static void outputFrame(uint32_t sum);

void ledsMessage(const char *text, uint32_t color, uint8_t scale, uint64_t startMs, uint64_t untilMs,
                 uint32_t zoneMask, const int16_t boxes[][4]) {
  strlcpy(msg.text, text, sizeof(msg.text));
  msg.color = color & 0xFFFFFF;
  msg.scale = scale;
  msg.start = startMs;
  msg.until = untilMs;
  msg.mask = zoneMask & ~(1UL << OTHER_ZONE);
  for (int z = 0; z < MAX_ZONES; z++) for (int k = 0; k < 4; k++) msg.box[z][k] = boxes[z][k];
  msg.on = text[0] && untilMs > nowMs();
}
void ledsMessageClear() { msg.on = false; }
bool ledsMessageActive() {
  if (msg.on && nowMs() >= msg.until) msg.on = false;
  return msg.on;
}

// Text pictures without a box from the sender: measured over this controller's LEDs (one picture per
// context: the whole look, each zone of a show, or each prop with its own look).
static void measureTextBoxes(bool show) {
  // The context each zone's LEDs are drawn with, and which box (k) it gathers: its zone, or MAX_ZONES for
  // the main look's single picture.
  FxCtx *ctx[MAX_ZONES];
  uint8_t key[MAX_ZONES];
  bool any = false;
  for (int z = 0; z < MAX_ZONES; z++) {
    bool own = (ownMask >> z) & 1;                       // (only set outside shows, or in a scene)
    ctx[z] = show ? &zoneCtx[z] : own ? &ownCtx[z] : &zoneCtx[0];
    key[z] = (show || own) ? z : MAX_ZONES;
    if (!ctx[z]->dark && ctx[z]->needBox && ctx[z]->textSlot >= 0) any = true;
  }
  if (!any) return;
  int32_t box[MAX_ZONES + 1][4];
  for (int k = 0; k <= MAX_ZONES; k++) { box[k][0] = box[k][2] = 32767; box[k][1] = box[k][3] = -32767; }
  for (uint16_t i = 0; i < total; i++) {
    if (geo[i].zone == OTHER_ZONE) continue;
    int z = geo[i].zone < MAX_ZONES ? geo[i].zone : 0;
    FxCtx &c = *ctx[z];
    if (c.dark || !c.needBox || c.textSlot < 0) continue;
    int32_t a, b;
    fxPictureXY(c, geo[i], a, b);
    int32_t *bx = box[key[z]];
    if (a < bx[0]) bx[0] = a;
    if (a > bx[1]) bx[1] = a;
    if (b < bx[2]) bx[2] = b;
    if (b > bx[3]) bx[3] = b;
  }
  for (int z = 0; z < MAX_ZONES; z++) {                   // each show zone or prop with its own look
    FxCtx &c = *ctx[z];
    if (key[z] != MAX_ZONES && !c.dark && c.needBox && c.textSlot >= 0) fxTextBox(c, c.fit, box[z][0], box[z][1], box[z][2], box[z][3]);
  }
  FxCtx &m = zoneCtx[0];                                  // the main look
  if (!show && !m.dark && m.needBox && m.textSlot >= 0) fxTextBox(m, m.fit, box[MAX_ZONES][0], box[MAX_ZONES][1], box[MAX_ZONES][2], box[MAX_ZONES][3]);
}

// The message's picture for each of its plants (from the street, like the server draws it).
static void prepareMessage() {
  FxText tx;
  tx.text = msg.text;
  tx.target = 0;
  tx.box[0] = 1; tx.box[1] = 0; tx.box[2] = 1; tx.box[3] = 0;
  tx.wallMs = nowMs();
  FxParams p = {FX_MARQUEE, 0, 255, msg.scale, 4128, msg.color, 0, 0, 0, 0, 0, &tx};
  uint64_t now = nowMs();
  fxPrepare(msgCtx, p, now > msg.start ? now - msg.start : 0);
  int32_t box[MAX_ZONES][4];
  bool measure = false;
  for (int z = 0; z < MAX_ZONES; z++) {
    msgFit[z].ok = 0;
    if (!((msg.mask >> z) & 1)) continue;
    if (msg.box[z][0] <= msg.box[z][1]) fxTextBox(msgCtx, msgFit[z], msg.box[z][0], msg.box[z][1], msg.box[z][2], msg.box[z][3]);
    else { measure = true; box[z][0] = box[z][2] = 32767; box[z][1] = box[z][3] = -32767; }
  }
  if (!measure) return;
  for (uint16_t i = 0; i < total; i++) {
    uint8_t z = geo[i].zone;
    if (z >= MAX_ZONES || !((msg.mask >> z) & 1) || msg.box[z][0] <= msg.box[z][1]) continue;
    int32_t a, b;
    fxPictureXY(msgCtx, geo[i], a, b);
    if (a < box[z][0]) box[z][0] = a;
    if (a > box[z][1]) box[z][1] = a;
    if (b < box[z][2]) box[z][2] = b;
    if (b > box[z][3]) box[z][3] = b;
  }
  for (int z = 0; z < MAX_ZONES; z++)
    if (((msg.mask >> z) & 1) && msg.box[z][0] > msg.box[z][1]) fxTextBox(msgCtx, msgFit[z], box[z][0], box[z][1], box[z][2], box[z][3]);
}

static void renderFrame() {
  if (lutBri != st.bri) rebuildLut();

  // A playing show gives every zone (plant) its own effect; otherwise one effect for all.
  bool show = showPlaying() && showFrame(uptimeMs(), zoneCtx);
  const uint8_t *overlay = ddpOverlay();  // messages from the server: drawn over everything
  bool message = ledsMessageActive();     // ... or drawn here (firmware 1.15+)
  bool off = false;
  // Props with their own look (firmware 1.16+): each gets its own context, the rest follow st (or a scene:
  // the normal look made of tracks, which they stay out of too; a show takes over everything).
  ownMask = 0;
  bool ownLit = false;
  if ((!show || showIsScene()) && !showBlackedOut()) {
    for (int z = 0; z < MAX_ZONES && z < ZONE_LOOKS; z++) {
      const ZoneLook &l = zoneLooks[z];
      if (!l.set || z == OTHER_ZONE) continue;
      ownMask |= 1UL << z;
      if (l.on && l.bri) {
        FxParams q = {l.fx, l.pal, l.bri, l.scl, fxRateFromSpeed(l.spd), l.c1, l.c2, 0, 0, 0, 0, nullptr};
        FxText tx;                          // Marquee / Countdown on this prop (zoneText)
        if (fxIsText(l.fx)) {
          tx.text = l.text ? l.text : "";
          tx.target = l.target;
          for (int k = 0; k < 4; k++) tx.box[k] = l.box[k];
          tx.wallMs = nowMs();
          q.tx = &tx;
        }
        fxPrepare(ownCtx[z], q, nowMs());
        ownLit = true;
      } else {
        ownCtx[z].dark = true;
      }
    }
  }
  if (!show) {
    if (showBlackedOut() || (!st.on && !ownLit)) {
      if (!overlay && !message) {
        if (!darkShown) { clearAll(); showAll(); darkShown = true; }
        return;
      }
      off = true;                           // lights off, but a message is showing
    } else if (!st.on) {
      zoneCtx[0].dark = true;               // only props with their own look are lit
    } else {
      FxParams p = {st.fx, st.pal, 255, st.scl, fxRateFromSpeed(st.spd), st.c1, st.c2, st.dx, st.dy, st.dz, st.hasDir, nullptr};
      FxText tx;
      if (st.hasText) {
        tx.text = st.text;
        tx.target = st.target;
        for (int k = 0; k < 4; k++) tx.box[k] = st.box[k];
        tx.wallMs = nowMs();
        p.tx = &tx;
      }
      fxPrepare(zoneCtx[0], p, nowMs());
    }
  }
  darkShown = false;
  if (!off) measureTextBoxes(show);
  if (message) prepareMessage();

  uint32_t sum = 0;
  uint8_t *p = fb;
  const uint8_t *layer = ddpLayer();      // online effects (streamed by the server)
  for (uint16_t i = 0; i < total; i++) {
    uint8_t zi = geo[i].zone < MAX_ZONES ? geo[i].zone : 0;
    const FxCtx &c = ((ownMask >> zi) & 1) ? ownCtx[zi] : show ? zoneCtx[zi] : zoneCtx[0];
    uint32_t col = 0;
    if (!c.dark && !off) {
      if (fxUsesLayer(c)) col = layer ? ((uint32_t)layer[i * 3] << 16) | ((uint32_t)layer[i * 3 + 1] << 8) | layer[i * 3 + 2] : 0;
      else col = fxPixel(c, geo[i], baseIdx + i);
      if (c.bri != 255) {
        uint16_t s = (uint16_t)c.bri + 1;
        col = ((((col >> 16) & 0xFF) * s >> 8) << 16) | ((((col >> 8) & 0xFF) * s >> 8) << 8) | ((col & 0xFF) * s >> 8);
      }
    }
    if (overlay) {                         // black = see-through; anything else replaces the effect
      const uint8_t *o = overlay + i * 3;
      if (o[0] | o[1] | o[2]) col = ((uint32_t)o[0] << 16) | ((uint32_t)o[1] << 8) | o[2];
    }
    if (message && geo[i].zone < MAX_ZONES && ((msg.mask >> geo[i].zone) & 1)) {   // letters on dark, not see-through
      bool lit;
      uint32_t m = fxTextPixel(msgCtx, msgFit[geo[i].zone], geo[i], lit);
      col = lit ? m : 0;
    }
    if (geo[i].zone == OTHER_ZONE) col = 0;   // on no prop: dark until it's assigned to one
    uint8_t r = lut[(col >> 16) & 0xFF], g = lut[(col >> 8) & 0xFF], b = lut[col & 0xFF];
    *p++ = r; *p++ = g; *p++ = b;
    sum += r + g + b;
  }

  outputFrame(sum);
}

// Sends `fb` to the strips, dimmed if needed to stay under the current limit.
static void outputFrame(uint32_t sum) {
  // Current limiter: ~20 mA per fully-lit colour channel.
  uint32_t scale = 256;
  if (cfg.maxMilliamps) {
    uint32_t mA = sum * 20 / 255;
    if (mA > cfg.maxMilliamps) scale = (uint32_t)cfg.maxMilliamps * 256 / mA;
  }

  const uint8_t *p = fb;
  for (int s = 0; s < cfg.nStrings; s++) {
    Adafruit_NeoPixel *np = strips[s];
    uint16_t n = cfg.strings[s].count;
    const StringCfg &sc = cfg.strings[s];
    for (uint16_t i = 0; i < n; i++) {
      uint8_t r = (p[0] * scale) >> 8, g = (p[1] * scale) >> 8, b = (p[2] * scale) >> 8;
      p += 3;
      if (sc.nOff && stringLedOff(sc, i)) r = g = b = 0;   // disabled LEDs stay dark, whatever is drawn
      if (isRgbw[s]) {
        uint8_t w = r < g ? (r < b ? r : b) : (g < b ? g : b);
        np->setPixelColor(i, r - w, g - w, b - w, w);
      } else {
        np->setPixelColor(i, r, g, b);
      }
    }
  }
  showAll();
}

static void renderIdentify() {
  static const uint32_t cols[MAX_STRINGS] = {0x400000, 0x004000, 0x000040, 0x303000};
  bool onPhase = ((millis() / 300) & 1) == 0;
  for (int s = 0; s < cfg.nStrings; s++) {
    uint32_t c = onPhase ? cols[s] : 0;
    for (uint16_t i = 0; i < cfg.strings[s].count; i++) {
      uint32_t k = stringLedOff(cfg.strings[s], i) ? 0 : c;
      strips[s]->setPixelColor(i, (k >> 16) & 0xFF, (k >> 8) & 0xFF, k & 0xFF);
    }
  }
  showAll();
}

void ledsTick() {
  if (!total) return;
  uint32_t now = millis();

  if (scanning) {
    if (now - scanLast > SCAN_TIMEOUT_MS) scanSet(false);   // app went away
    return;                                                  // pixels only change on command
  }
  if (now - lastFrame < FRAME_MS) return;
  lastFrame = now;

  if (identifyUntil) {
    if ((int32_t)(identifyUntil - now) > 0) { renderIdentify(); darkShown = false; return; }
    identifyUntil = 0;
  }
  if (ddpActive()) return;          // xLights is driving the LEDs
  renderFrame();
}

void ledsShowRealtime(const uint8_t *rgb) {
  if (!total || !fb || scanning) return;
  uint32_t sum = 0;
  uint16_t s = (uint16_t)st.bri + 1;           // master brightness, linear (xLights does its own curves)
  for (size_t i = 0; i < (size_t)total * 3; i++) {
    fb[i] = (uint8_t)((rgb[i] * s) >> 8);
    sum += fb[i];
  }
  darkShown = false;
  outputFrame(sum);
}

// ---------- scan mode ----------
void scanSet(bool on) {
  if (on) showStop();
  scanning = on;
  scanLast = millis();
  soloCount = 0;
  darkShown = false;
  if (total) { clearAll(); showAll(); }
}
bool scanActive() { return scanning; }

bool scanSolo(int s, int i, uint8_t v) {
  ScanLed one = {s, i, SCAN_WHITE};
  return scanLight(i >= 0 ? &one : nullptr, i >= 0 ? 1 : 0, v);
}

// Lights the given LEDs (and nothing else on this controller), each white at `v` or in its own colour.
// Only the strings that change are sent.
bool scanLight(const ScanLed *leds, int n, uint8_t v) {
  if (!scanning) scanSet(true);
  scanLast = millis();
  uint8_t mask = 0;
  for (uint8_t k = 0; k < soloCount; k++) {
    strips[soloString[k]]->setPixelColor(soloIndex[k], 0, 0, 0, 0);
    mask |= 1 << soloString[k];
  }
  soloCount = 0;
  bool ok = true;
  for (int k = 0; k < n && k < SCAN_LIT; k++) {
    int s = leds[k].string, i = leds[k].index;
    if (i < 0) continue;
    if (s < 0 || s >= cfg.nStrings || i >= cfg.strings[s].count) { ok = false; continue; }
    if (stringLedOff(cfg.strings[s], i)) continue;              // disabled: stays dark
    uint32_t c = leds[k].color;
    if (c == SCAN_WHITE) {
      if (isRgbw[s]) strips[s]->setPixelColor(i, 0, 0, 0, v);
      else           strips[s]->setPixelColor(i, v, v, v);
    } else {
      strips[s]->setPixelColor(i, (c >> 16) & 0xFF, (c >> 8) & 0xFF, c & 0xFF, 0);   // (RGBW: white chip off)
    }
    soloString[soloCount] = s; soloIndex[soloCount] = i; soloCount++;
    mask |= 1 << s;
  }
  if (mask) transmit(mask);
  return ok;
}

void identifyStart() { identifyUntil = millis() + 4000; if (!identifyUntil) identifyUntil = 1; }

// ---------- position upload ----------
static uint16_t posExpected = 0;

bool posBegin(uint16_t n) {
  if (n != total || !total) return false;
  posExpected = n;
  return true;
}
bool posSet(uint16_t idx, const Geo &g) {
  if (idx >= posExpected || idx >= total) return false;
  geo[idx] = g;
  return true;
}
bool posCommit(uint32_t baseIndex, uint32_t newId) {
  if (!total || posExpected != total) return false;
  baseIdx = baseIndex;
  geoId = newId;
  mapped = true;

  PosHeader hd = {POS_MAGIC, total, 0, baseIdx, geoId};
  File f = LittleFS.open("/pos.bin", "w");
  if (!f) return false;
  f.write((const uint8_t *)&hd, sizeof(hd));
  f.write((const uint8_t *)geo, (size_t)total * sizeof(Geo));
  f.write((const uint8_t *)zoneFrames, sizeof(zoneFrames));
  f.close();
  return true;
}
uint32_t posId() { return mapped ? geoId : 0; }

void posClear() {
  LittleFS.remove("/pos.bin");
  posExpected = 0;
  if (total) synthGeo();
}
