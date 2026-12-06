// Pixel sniffer: listens to an addressable-LED data line and prints what it sees over USB.
//
// Connect the data line to SNIFF_PIN through a voltage divider (the line is 5 V or more; the ESP32 takes
// 3.3 V at most) and join the grounds; see README.md. Open the USB serial console at 115200 baud.
//
// It times every edge with the CPU's cycle counter in a tight loop with interrupts off (up to ~220 ms at a
// time, under the interrupt watchdog). On the S2 and S3 the pin is read through "dedicated GPIO" (one CPU
// instruction), which resolves about 50 ns; the original ESP32 reads the GPIO register, a few times slower.
//
// Commands (type a letter and press Enter):
//   d  detailed report of the next frame (every pause, the first 64 LEDs' bytes)
//   r  raw: the first 400 high/low times of the next frame, in ns
//   s  summary once a second (the default); q stops it
//   p<n>  listen on GPIO n instead (e.g. p5)
//   i<us> how long the line must be quiet to end a frame (default 50 us; raise it if a protocol pauses
//         longer than that inside a frame, which otherwise shows up as lots of short frames)
//   t <leds> [kHz] [fps] [gap_us]   SEND test frames instead (on GPIO 16, ESPectacle's LED pin, so flash
//         this onto an ESPectacle controller and plug the curtain in): a dim blue background with a red dot
//         that moves one LED per frame. e.g. "t 400 800 60" is like ESPectacle, "t 400 680 4" like the
//         curtain's own controller. kHz is the bit rate; gap_us the least quiet time between frames.
//         "t" alone stops sending; o<n> sends on GPIO n instead.
//   w <t0h_ns> <t1h_ns>   test frames' pulse widths (w alone: WS2812 proportions of the bit)
//   m <high_us> <low_us>  start each test frame with a long pulse, like the curtain's controller (m alone: none)
//   g <leds> <high_ns> <low_ns>  a marker after every <leds> LEDs: that group's last bit stretched (g alone: none)
//   h  help
#include <Arduino.h>
#include "soc/gpio_reg.h"
#include "esp_heap_caps.h"
#include "esp_timer.h"
#include "driver/rmt.h"
#include "soc/soc_caps.h"
#if SOC_DEDICATED_GPIO_SUPPORTED
#include "driver/dedic_gpio.h"
#include "hal/cpu_ll.h"
static dedic_gpio_bundle_handle_t bundle = nullptr;
static uint32_t dedicMask = 0;                  // the pin's bit in a dedicated-GPIO read (0: not in use)
#endif
#include "analyze.h"

#ifndef SNIFF_PIN
#define SNIFF_PIN 5
#endif

static uint32_t MHZ = 240;                       // CPU clock: cycles per microsecond (measured at start-up)
static uint32_t idleUs = 50;                     // a low this long ends a frame (WS2812 needs >= 50 us to latch)
static const uint32_t WAIT_MS = 60;              // how long to wait for a frame to start (interrupts off)
static const uint32_t FRAME_MS = 100;            // longest frame captured (1500 LEDs at 800 kHz is 45 ms)
static const uint32_t MAX_GAPS = 256;

static uint16_t *d = nullptr;                    // edge-to-edge times (cycles), see analyze.h
static uint32_t maxEdges = 0;
static uint32_t *scratch = nullptr;
static uint32_t gapIdx[MAX_GAPS], gapCyc[MAX_GAPS];
static int pin = SNIFF_PIN;
static int txPin = 16;                           // test frames go out here (ESPectacle's LED pin)
static uint32_t inReg;
static uint32_t inBit;
static bool invert = false;

// Always inlined: the capture loop runs from internal RAM (IRAM) and must not call out to flash.
#define FAST inline __attribute__((always_inline))
static FAST uint32_t ccount() { uint32_t c; asm volatile("rsr %0, ccount" : "=a"(c)); return c; }
static FAST bool level() {
#if SOC_DEDICATED_GPIO_SUPPORTED
  if (dedicMask) return ((cpu_ll_read_dedic_gpio_in() & dedicMask) != 0) != invert;
#endif
  return (((REG_READ(inReg) >> inBit) & 1) != 0) != invert;
}

static void usePin(int p) {
  pin = p;
  pinMode(pin, INPUT);
  inReg = pin < 32 ? GPIO_IN_REG : GPIO_IN1_REG;
  inBit = pin & 31;
#if SOC_DEDICATED_GPIO_SUPPORTED
  if (bundle) { dedic_gpio_del_bundle(bundle); bundle = nullptr; }
  dedicMask = 0;
  int pins[1] = {pin};
  dedic_gpio_bundle_config_t cfg = {};
  cfg.gpio_array = pins;
  cfg.array_size = 1;
  cfg.flags.in_en = 1;
  if (dedic_gpio_new_bundle(&cfg, &bundle) == ESP_OK) dedic_gpio_get_in_mask(bundle, &dedicMask);
  Serial.printf(dedicMask ? "Reading GPIO %d through dedicated GPIO (fast).\n" : "Reading GPIO %d through the GPIO register.\n", pin);
#endif
}

struct Capture {
  int result;                    // 1 ok, 0 no quiet gap (line busy or stuck high), -1 no frame started
  uint32_t stored, total, nGaps;
  uint32_t idleBefore;           // cycles the line was low before the frame (at least)
  uint32_t gapAfter, every;      // cycles: end of frame to the next one's start; start to start (0: not seen)
  int64_t startUs;               // when the frame started (esp_timer clock)
};

/** Waits for a frame and records its edges (IRAM: no flash cache misses while interrupts are off). */
static IRAM_ATTR __attribute__((noinline)) Capture captureFrame() {
  Capture c = {};
  const uint32_t idle = idleUs * MHZ, wait = WAIT_MS * 1000 * MHZ, longest = FRAME_MS * 1000 * MHZ;
  int64_t t0us = esp_timer_get_time();
  portDISABLE_INTERRUPTS();
  uint32_t t0 = ccount(), lowSince = t0, now;
  // 1. A quiet (low) spell, so we start at the beginning of a frame.
  for (;;) {
    now = ccount();
    if (level()) lowSince = now;
    else if (now - lowSince >= idle) break;
    if (now - t0 > wait) { portENABLE_INTERRUPTS(); c.result = 0; return c; }
  }
  // 2. The first rising edge.
  while (!level()) {
    if (ccount() - t0 > wait) { portENABLE_INTERRUPTS(); c.result = -1; return c; }
  }
  uint32_t start = ccount(), last = start;
  c.idleBefore = start - lowSince;
  c.startUs = t0us + (start - t0) / MHZ;
  // 3. Every edge until the line is quiet again.
  bool cur = true;
  uint32_t n = 1, total = 1, ng = 0;
#if SOC_DEDICATED_GPIO_SUPPORTED
  if (dedicMask) {
    // The fast path: everything in registers, one instruction to read the pin, so edges are timed to a
    // few dozen ns instead of the ~160 ns of the general loop below.
    const uint32_t mask = dedicMask, inv = invert ? dedicMask : 0, maxE = maxEdges;
    uint16_t *dd = d;
    uint32_t curv = mask;
    for (;;) {
      uint32_t v = (cpu_ll_read_dedic_gpio_in() ^ inv) & mask;
      now = ccount();
      if (v != curv) {
        curv = v;
        uint32_t dt = now - last;
        last = now;
        total++;
        if (n < maxE) {
          if (dt >= 0xFFFF) { dd[n] = 0xFFFF; if (ng < MAX_GAPS) { gapIdx[ng] = n; gapCyc[ng] = dt; ng++; } }
          else dd[n] = (uint16_t)dt;
          n++;
        }
      } else if (!curv && now - last >= idle) break;
      if (now - start > longest) break;
    }
  } else
#endif
  for (;;) {
    bool l = level();
    now = ccount();
    if (l != cur) {
      cur = l;
      uint32_t dt = now - last;
      last = now;
      total++;
      if (n < maxEdges) {
        if (dt >= 0xFFFF) { d[n] = 0xFFFF; if (ng < MAX_GAPS) { gapIdx[ng] = n; gapCyc[ng] = dt; ng++; } }
        else d[n] = (uint16_t)dt;
        n++;
      }
    } else if (!cur && now - last >= idle) break;
    if (now - start > longest) break;
  }
  // 4. When the next frame starts (how often frames come).
  uint32_t end = last;
  for (;;) {
    now = ccount();
    if (level()) { c.gapAfter = now - end; c.every = now - start; break; }
    if (now - end > wait) break;
  }
  portENABLE_INTERRUPTS();
  d[0] = 0;
  c.result = 1; c.stored = n; c.total = total; c.nGaps = ng;
  return c;
}

static uint32_t ns(uint32_t cycles) { return (uint32_t)((uint64_t)cycles * 1000 / MHZ); }
static void out(const char *s) { Serial.print(s); }

/** Cycles per pass of the capture loop's pin read: the timing resolution. */
static IRAM_ATTR __attribute__((noinline)) uint32_t loopCycles() {
  volatile bool sink = false;
  portDISABLE_INTERRUPTS();
  uint32_t a = ccount(), last = a, now = a;
#if SOC_DEDICATED_GPIO_SUPPORTED
  if (dedicMask) {                     // as the capture's fast path
    const uint32_t mask = dedicMask;
    uint32_t curv = 0, edges = 0;
    for (int i = 0; i < 4000; i++) {
      uint32_t v = cpu_ll_read_dedic_gpio_in() & mask;
      now = ccount();
      if (v != curv) { curv = v; edges++; } else if (!curv && now - last >= 0x7FFFFFFF) break;
      if (now - a > 0x7FFFFFFF) break;
    }
    sink = edges;
  } else
#endif
  for (int i = 0; i < 4000; i++) { sink = level(); now = ccount(); if (sink) last = now; }
  portENABLE_INTERRUPTS();
  (void)last;
  return (now - a) / 4000;
}

/**
 * Measures the CPU clock against the microsecond timer (instead of trusting the setting: a wrong clock
 * scales every time reported), and how finely edges can be timed.
 */
static void calibrate() {
  int64_t u0 = esp_timer_get_time();
  uint32_t c0 = ccount();
  delay(200);
  int64_t u1 = esp_timer_get_time();
  uint32_t c1 = ccount();
  uint32_t mhz = (uint32_t)(((uint64_t)(c1 - c0) + (uint64_t)(u1 - u0) / 2) / (uint64_t)(u1 - u0));
  Serial.printf("CPU clock: %lu MHz measured (%lu MHz set).\n", (unsigned long)mhz, (unsigned long)getCpuFrequencyMhz());
  if (mhz >= 40 && mhz <= 400) MHZ = mhz;
  uint32_t per = loopCycles();
  Serial.printf("Timing resolution: about %lu ns (%lu cycles per sample).\n", (unsigned long)(per * 1000 / MHZ), (unsigned long)per);
}

/** About 20 ms of the raw line: is anything there, and which way up is it? */
static void lineCheck() {
  uint32_t high = 0, samples = 0, edges = 0;
  bool prev = level();
  uint32_t t0 = millis();
  while (millis() - t0 < 20) {
    bool l = ((REG_READ(inReg) >> inBit) & 1) != 0;
    high += l; samples++;
    if (l != prev) edges++;
    prev = l;
  }
  uint32_t pct = samples ? high * 100 / samples : 0;
  Serial.printf("GPIO %d: high %lu%% of the time, %lu changes in 20 ms (sampled, so fast signals show fewer)\n",
                pin, (unsigned long)pct, (unsigned long)edges);
  bool was = invert;
  invert = pct > 60;               // a data line that idles high: read it upside down
  if (invert != was || invert) Serial.printf(invert ? "  -> the line rests high: reading it inverted\n" : "  -> reading it the normal way up\n");
}

static void help() {
  Serial.printf("\nESPectacle pixel sniffer on GPIO %d, frames end after %lu us quiet.\n"
                "Commands: d detail, r raw pulses, s summary, q quiet, p<n> pin, i<us> quiet time, h help\n"
                "          t <leds> [kHz] [fps] [gap_us] send test frames on GPIO %d (t alone stops), o<n> send on GPIO n,\n"
                "          w <t0h_ns> <t1h_ns> pulse widths, m <high_us> <low_us> start pulse, g <leds> <high_ns> <low_ns> group markers\n",
                pin, (unsigned long)idleUs, txPin);
}

// ---- sending test frames (RMT, so the timing is exact: 25 ns steps) ----

static bool sending = false, txReady = false;
static uint32_t txLeds = 400, txKhz = 800, txFps = 60, txGapUs = 300, txFrame = 0, txLastNote = 0;
static uint8_t *txBuf = nullptr;
static rmt_item32_t bit0, bit1;

static uint32_t txT0hNs = 0, txT1hNs = 0;            // pulse widths (0: WS2812 proportions of the bit)
static uint32_t txMarkHighUs = 0, txMarkLowUs = 0;     // a start pulse before each frame (0: none)
static rmt_item32_t *txItems = nullptr;
static uint32_t txGroupLeds = 0, txGroupHighNs = 0, txGroupLowNs = 0;   // stretch the last bit of every group

static bool txStart() {
  if (!txReady) {
    rmt_config_t cfg = RMT_DEFAULT_CONFIG_TX((gpio_num_t)txPin, RMT_CHANNEL_0);
    cfg.clk_div = 2;                                  // 80 MHz / 2: 25 ns per tick
    if (rmt_config(&cfg) != ESP_OK || rmt_driver_install(RMT_CHANNEL_0, 0, 0) != ESP_OK) return false;
    txReady = true;
  }
  uint32_t period = 40000 / txKhz;                    // ticks
  // WS2812 proportions unless set: a 0 is high for ~32% of the bit, a 1 for ~64%.
  uint32_t h0 = txT0hNs ? txT0hNs / 25 : period * 32 / 100, h1 = txT1hNs ? txT1hNs / 25 : period * 64 / 100;
  if (h0 < 2) h0 = 2;
  if (h1 < 2) h1 = 2;
  if (h0 + 2 > period) h0 = period - 2;
  if (h1 + 2 > period) h1 = period - 2;
  bit0.level0 = 1; bit0.duration0 = h0; bit0.level1 = 0; bit0.duration1 = period - h0;
  bit1.level0 = 1; bit1.duration0 = h1; bit1.level1 = 0; bit1.duration1 = period - h1;
  free(txBuf); free(txItems);
  txBuf = (uint8_t *)malloc(txLeds * 3);
  txItems = (rmt_item32_t *)malloc((txLeds * 24 + 1) * sizeof(rmt_item32_t));
  if (!txBuf || !txItems) return false;
  txFrame = 0;
  return true;
}

static void txDescribe() {
  Serial.printf("Sending on GPIO %d: %lu LEDs, %lu kHz (0 = high %lu ns, 1 = high %lu ns), up to %lu frames/s, at least %lu us between frames",
                txPin, (unsigned long)txLeds, (unsigned long)txKhz, (unsigned long)(bit0.duration0 * 25), (unsigned long)(bit1.duration0 * 25),
                (unsigned long)txFps, (unsigned long)txGapUs);
  if (txMarkHighUs) Serial.printf(", each frame starting with %lu us high then %lu us low", (unsigned long)txMarkHighUs, (unsigned long)txMarkLowUs);
  if (txGroupLeds) Serial.printf(", every %lu LEDs' last bit stretched to high %lu ns / low %lu ns", (unsigned long)txGroupLeds,
                                 (unsigned long)txGroupHighNs, (unsigned long)txGroupLowNs);
  Serial.println(".");
}

static void txStop() {
  if (txReady) { rmt_driver_uninstall(RMT_CHANNEL_0); txReady = false; }
  free(txBuf); txBuf = nullptr;
  free(txItems); txItems = nullptr;
  sending = false;
}

/** One frame: dim blue everywhere, a red dot moving one LED per frame (GRB byte order, like WS2812). */
static void sendFrame() {
  uint32_t dot = txFrame % txLeds;
  for (uint32_t i = 0; i < txLeds; i++) {
    uint8_t *q = txBuf + i * 3;
    if (i == dot) { q[0] = 0; q[1] = 160; q[2] = 0; }
    else { q[0] = 0; q[1] = 0; q[2] = 12; }
  }
  uint32_t k = 0;
  if (txMarkHighUs) {
    rmt_item32_t m;
    m.level0 = 1; m.duration0 = txMarkHighUs * 40 > 32767 ? 32767 : txMarkHighUs * 40;
    m.level1 = 0; m.duration1 = txMarkLowUs * 40 > 32767 ? 32767 : (txMarkLowUs ? txMarkLowUs * 40 : 1);
    txItems[k++] = m;
  }
  for (uint32_t i = 0; i < txLeds * 3; i++) {
    for (int b = 7; b >= 0; b--) txItems[k++] = ((txBuf[i] >> b) & 1) ? bit1 : bit0;
    // A marker after every group of LEDs: the group's last bit with a longer high and/or low.
    if (txGroupLeds && (i + 1) % (txGroupLeds * 3) == 0 && i + 1 < txLeds * 3) {
      if (txGroupHighNs) txItems[k - 1].duration0 = txGroupHighNs / 25 > 32767 ? 32767 : txGroupHighNs / 25;
      if (txGroupLowNs) txItems[k - 1].duration1 = txGroupLowNs / 25 > 32767 ? 32767 : txGroupLowNs / 25;
    }
  }
  rmt_write_items(RMT_CHANNEL_0, txItems, k, true);
  txFrame++;
}

static void sendLoop() {
  int64_t t0 = esp_timer_get_time();
  sendFrame();
  int64_t took = esp_timer_get_time() - t0;
  int64_t every = 1000000 / (txFps ? txFps : 1);
  int64_t wait = every - took;
  if (wait < (int64_t)txGapUs) wait = txGapUs;
  if (millis() - txLastNote > 3000) {
    Serial.printf("Sending: frame %lu, %lu LEDs at %lu kHz, a frame takes %lu us, then %lu us quiet\n",
                  (unsigned long)txFrame, (unsigned long)txLeds, (unsigned long)txKhz, (unsigned long)took, (unsigned long)wait);
    txLastNote = millis();
  }
  if (wait > 2000) delay(wait / 1000); else delayMicroseconds((uint32_t)wait);
}

enum Mode { SUMMARY, QUIET } mode = SUMMARY;
static bool wantDetail = true, wantRaw = false;
static String lastShape;
static uint32_t frames = 0, noGap = 0, noFrame = 0, lastPrint = 0;
// Frame starts seen one after another: the shortest time between two is how often frames come (or a
// multiple of it, if one was missed while printing).
static int64_t prevStartUs = 0;
static uint32_t shortestUs = 0;

void setup() {
  setCpuFrequencyMhz(240);
  Serial.begin(115200);
  delay(1500);                     // native USB: give the console a moment to connect
  // The biggest buffer that fits, leaving some memory for everything else.
  for (uint32_t want = 64000; want >= 4000; want -= 4000) {
    d = (uint16_t *)heap_caps_malloc(want * 2, MALLOC_CAP_INTERNAL | MALLOC_CAP_8BIT);
    scratch = d ? (uint32_t *)heap_caps_malloc(want / 2 * 4 + 64, MALLOC_CAP_8BIT) : nullptr;
    if (d && scratch) { maxEdges = want; break; }
    free(d); free(scratch); d = nullptr; scratch = nullptr;
  }
  usePin(pin);
  calibrate();
  help();
  Serial.printf("Room for %lu edges (%lu LEDs of 24 bits) per frame.\n", (unsigned long)maxEdges, (unsigned long)(maxEdges / 48));
  lineCheck();
}

static void command(String s) {
  s.trim();
  if (!s.length()) return;
  char c = s[0];
  if (c != 'q') prevStartUs = 0;     // printing took a while: don't count that gap
  if (c == 'd') wantDetail = true;
  else if (c == 'r') wantRaw = true;
  else if (c == 's') { mode = SUMMARY; lastShape = ""; }
  else if (c == 'q') mode = QUIET;
  else if (c == 't') {
    unsigned long n = 0, khz = 800, fps = 60, gap = 300;
    int got = sscanf(s.c_str() + 1, "%lu %lu %lu %lu", &n, &khz, &fps, &gap);
    if (got < 1 || n == 0) { txStop(); Serial.println("Stopped sending; listening again."); return; }
    if (n > 3000 || khz < 200 || khz > 1600 || fps < 1 || fps > 200 || gap > 1000000) {
      Serial.println("t <leds 1-3000> [kHz 200-1600] [fps 1-200] [gap_us]"); return;
    }
    txLeds = n; txKhz = khz; txFps = fps; txGapUs = gap;
    if (!txStart()) { Serial.println("Couldn't start sending (out of memory, or the RMT channel is busy)."); txStop(); return; }
    sending = true;
    txDescribe();
    Serial.println("A red dot should move one LED per frame through every box. Type t to stop.");
  }
  else if (c == 'g') {
    unsigned long n = 0, h = 0, l = 0;
    sscanf(s.c_str() + 1, "%lu %lu %lu", &n, &h, &l);
    txGroupLeds = n; txGroupHighNs = h; txGroupLowNs = l;
    if (n) Serial.printf("Test frames: after every %lu LEDs, the last bit is high %lu ns, low %lu ns (0: unchanged).\n", n, h, l);
    else Serial.println("Test frames: no markers between groups.");
    if (sending) txDescribe();
  }
  else if (c == 'w' || c == 'm') {
    unsigned long a = 0, b = 0;
    sscanf(s.c_str() + 1, "%lu %lu", &a, &b);
    if (c == 'w') { txT0hNs = a; txT1hNs = b; Serial.printf(a ? "Test frames: 0 = high %lu ns, 1 = high %lu ns.\n" : "Test frames: WS2812 pulse widths.\n", a, b); }
    else { txMarkHighUs = a; txMarkLowUs = b; Serial.printf(a ? "Test frames start with %lu us high, then %lu us low.\n" : "Test frames: no start pulse.\n", a, b); }
    if (sending) { if (txStart()) txDescribe(); else { Serial.println("Couldn't restart sending."); txStop(); } }
  }
  else if (c == 'o') { int p = s.substring(1).toInt(); if (p >= 0 && p <= 48 && p != pin) { txStop(); txPin = p; Serial.printf("Test frames go out on GPIO %d.\n", p); } }
  else if (c == 'i') { int us = s.substring(1).toInt(); if (us >= 10 && us <= 20000) { idleUs = us; lastShape = ""; wantDetail = true; Serial.printf("Frames now end after %d us quiet.\n", us); } }
  else if (c == 'p') { int p = s.substring(1).toInt(); if (p >= 0 && p <= 48) { usePin(p); lastShape = ""; lineCheck(); wantDetail = true; } }
  else help();
}

// Typed characters, collected until Enter (a terminal sends each key as it's pressed), echoed back since
// most terminals don't show what you type.
static String typed;

static void readKeys() {
  while (Serial.available()) {
    char ch = (char)Serial.read();
    if (ch == '\r' || ch == '\n') {
      if (typed.length()) { Serial.println(); String line = typed; typed = ""; command(line); }
    } else if (ch == 8 || ch == 127) {             // backspace
      if (typed.length()) { typed.remove(typed.length() - 1); Serial.print("\b \b"); }
    } else if (typed.length() < 60) {
      typed += ch;
      Serial.print(ch);
    }
  }
}

void loop() {
  readKeys();
  if (typed.length()) { delay(5); return; }        // someone is typing: don't print over it
  if (sending) { sendLoop(); return; }      // not listening meanwhile (listening turns interrupts off)
  if (!d) { Serial.println("Not enough memory for a capture buffer."); delay(2000); return; }

  Capture c = captureFrame();
  if (c.result == 0) noGap++;
  else if (c.result < 0) noFrame++;
  else {
    frames++;
    if (c.total > 16 && prevStartUs) {
      uint32_t dt = (uint32_t)(c.startUs - prevStartUs);
      if (dt > 1000 && dt < 2000000 && (!shortestUs || dt < shortestUs)) shortestUs = dt;
    }
    if (c.total > 16) prevStartUs = c.startUs;
  }

  if (c.result == 1 && (wantDetail || wantRaw || mode == SUMMARY)) {
    FrameInfo f;
    analyzeFrame(d, c.stored, c.total, gapIdx, gapCyc, c.nGaps, MHZ, scratch, f);
    // The "shape" of a frame: if it changes (different length, timing or pauses), report it in full.
    char shape[64];
    // Coarse, so a few lost bits or a changing first pulse don't count as a new shape.
    snprintf(shape, sizeof shape, "%lu/%lu/%lu", (unsigned long)((f.bits + 24) / 48), (unsigned long)(f.period / 250),
             (unsigned long)(f.nPauses + f.morePauses > 0));
    bool changed = lastShape != shape;
    if (wantRaw) {
      Serial.printf("\nRaw pulses of a %lu-bit frame (ns, high/low):\n", (unsigned long)f.bits);
      for (uint32_t i = 1; i < c.stored && i <= 400; i++) {
        uint32_t cyc = d[i];
        if (cyc == 0xFFFF) for (uint32_t k = 0; k < c.nGaps; k++) if (gapIdx[k] == i) cyc = gapCyc[k];
        Serial.printf("%s%lu%s", i % 2 ? "H" : "L", (unsigned long)ns(cyc), i % 16 == 0 ? "\n" : " ");
      }
      Serial.println();
      wantRaw = false;
    }
    if (wantDetail || (mode == SUMMARY && changed)) {
      Serial.printf("\n=== Frame (%s) ===\n", wantDetail ? "detail" : "new shape");
      printFrame(f, ns(c.gapAfter), c.every ? ns(c.every) : shortestUs * 1000, ns(c.idleBefore), out, wantDetail);
      wantDetail = false;
      lastShape = shape;
      lastPrint = millis();
    } else if (mode == SUMMARY && millis() - lastPrint >= 1000) {
      Serial.printf("%lu frames, %lu bits, %lu LEDs (24-bit)", (unsigned long)frames, (unsigned long)f.bits, (unsigned long)(f.bits / 24));
      uint32_t every = c.every ? ns(c.every) : shortestUs * 1000;
      if (every) Serial.printf(", %lu.%lu frames/s (one every %lu ms)", (unsigned long)(1000000000ull / every),
                               (unsigned long)(10000000000ull / every % 10), (unsigned long)(every / 1000000));
      if (f.nPauses) Serial.printf(", %lu pauses", (unsigned long)(f.nPauses + f.morePauses));
      Serial.printf(", first LED %02x%02x%02x\n", f.bytes[0], f.bytes[1], f.bytes[2]);
      lastPrint = millis();
      shortestUs = 0;              // measure afresh for the next summary
    }
  } else if (c.result != 1 && mode == SUMMARY && millis() - lastPrint >= 2000) {
    if (c.result == 0) Serial.printf("The line never goes quiet for %lu us: stuck high, inverted, or not a WS2812-style signal (type p%d to re-check).\n", (unsigned long)idleUs, pin);
    else Serial.println("No frames (the line is quiet). Check the wiring and that the controller is sending.");
    lastPrint = millis();
  }
  delay(1);                        // let the idle task run (the task watchdog watches it)
}
