#include "settings.h"
#include "statejson.h"
#include "effects.h"           // fxClamp, PAL_COUNT
#include "build_config.h"
#include <ArduinoJson.h>
#include <LittleFS.h>
#include <sys/time.h>
#include <esp_timer.h>

Config cfg;
State  st;
ZoneLook zoneLooks[ZONE_LOOKS];
uint32_t zoneLooksId = 0;
String deviceId;

static bool     stateDirty = false;
static uint32_t stateDirtyAt = 0;

#if defined(CONFIG_IDF_TARGET_ESP32S3)
// ESP32-S3: 0/3/45/46 = boot straps, 19/20 = USB, 22-34 = flash/PSRAM or missing,
// 35-37 = octal PSRAM on N16R8-type boards, 43/44 = serial, 48 = onboard RGB LED on DevKitC boards.
bool validPin(int pin) {
  if (pin == 1 || pin == 2) return true;
  if (pin >= 4 && pin <= 18) return true;
  if (pin == 21) return true;
#if !defined(ESPECTACLE_OCTAL_PSRAM)
  if (pin >= 35 && pin <= 37) return true;
#endif
  if (pin >= 38 && pin <= 42) return true;
  if (pin == 47) return true;
  return false;
}
#elif defined(CONFIG_IDF_TARGET_ESP32)
// Original ESP32 (WROOM-32 DevKits): 0/2/5/12/15 = boot straps, 1/3 = serial, 6-11 = flash,
// 34-39 = input only. (16/17 are free on WROOM; WROVER modules use them for PSRAM.)
bool validPin(int pin) {
  static const uint8_t ok[] = {4, 13, 14, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33};
  for (uint8_t p : ok) if (p == pin) return true;
  return false;
}
#else
// ESP32-S2: 0 = boot button, 19/20 = USB, 26-32 = flash/PSRAM, 46 = input only.
bool validPin(int pin) {
  if (pin >= 1 && pin <= 18) return true;
  if (pin == 21) return true;
  if (pin >= 33 && pin <= 45) return true;
  return false;
}
#endif

// Any order of R, G, B (3 channels) or R, G, B, W (4 channels), as the strip receives them: "GRB", "WBRG"...
bool validOrder(const char *o) {
  size_t n = strlen(o);
  if (n != 3 && n != 4) return false;
  for (const char *need = n == 4 ? "RGBW" : "RGB"; *need; need++) {
    const char *p = strchr(o, *need);
    if (!p || strchr(p + 1, *need)) return false;      // missing or repeated
  }
  return true;
}

static void defaults() {
  memset(&cfg, 0, sizeof(cfg));
#ifdef ESPECTACLE_NAME
  strlcpy(cfg.name, ESPECTACLE_NAME, sizeof(cfg.name));
#else
  snprintf(cfg.name, sizeof(cfg.name), "Tree %s", deviceId.c_str());
#endif
  cfg.speaker = {false, -1, -1, -1, 60};
  cfg.nStrings = 1;
#ifdef ESPECTACLE_LED_PIN
  cfg.strings[0].pin = validPin(ESPECTACLE_LED_PIN) ? ESPECTACLE_LED_PIN : DEFAULT_LED_PIN;
#else
  cfg.strings[0].pin = DEFAULT_LED_PIN;
#endif
#ifdef ESPECTACLE_LED_COUNT
  cfg.strings[0].count = ESPECTACLE_LED_COUNT;
#else
  cfg.strings[0].count = 50;
#endif
  strcpy(cfg.strings[0].order, "GRB");
  cfg.maxMilliamps = 2000;

  st.on = true; st.fx = 1; st.pal = 1; st.bri = 128; st.spd = 96; st.scl = 128;
  st.hasDir = false; st.dx = st.dy = st.dz = 0;
  st.c1 = 0xFF0000; st.c2 = 0x00A000;
  st.hasText = false; st.text[0] = 0; st.target = 0;
  st.box[0] = 1; st.box[1] = 0; st.box[2] = 1; st.box[3] = 0;
}

void stateTextFrom(JsonVariantConst d) {
  st.hasText = d["text"].is<const char *>();
  strlcpy(st.text, st.hasText ? d["text"].as<const char *>() : "", sizeof(st.text));
  st.target = d["target"].is<long long>() ? (uint32_t)(d["target"].as<long long>() / 1000) : 0;
  JsonArrayConst b = d["box"].as<JsonArrayConst>();
  if (st.hasText && b.size() == 4) {
    for (int i = 0; i < 4; i++) st.box[i] = (int16_t)constrain(b[i].as<long>(), -32767L, 32767L);
  } else {
    st.box[0] = 1; st.box[1] = 0; st.box[2] = 1; st.box[3] = 0;
  }
}

void stateTextTo(JsonObject o) {
  if (!st.hasText) return;
  o["text"] = st.text;
  if (st.target) o["target"] = (long long)st.target * 1000;
  if (st.box[0] <= st.box[1]) { JsonArray b = o["box"].to<JsonArray>(); for (int i = 0; i < 4; i++) b.add(st.box[i]); }
}

static void zoneUnset(ZoneLook &l) {
  l.set = false;
  if (l.text) { free(l.text); l.text = nullptr; }
}

void zonesClear(bool keepFixed) {
  bool dropped = false;
  for (int z = 0; z < ZONE_LOOKS; z++) {
    ZoneLook &l = zoneLooks[z];
    if (!l.set || (keepFixed && (l.flags & ZONE_FIXED))) continue;
    zoneUnset(l);
    dropped = true;
  }
  // The server's id no longer matches once a look was dropped (it then sends the fixed ones again).
  if (dropped || !keepFixed) zoneLooksId = 0;
}

void zonesFrom(JsonVariantConst d) {
  zonesClear();
  for (JsonArrayConst a : d["zones"].as<JsonArrayConst>()) {
    if (a.size() < 9) continue;
    int z = a[0] | -1;
    if (z < 0 || z >= ZONE_LOOKS) continue;
    ZoneLook &l = zoneLooks[z];
    zoneUnset(l);
    l.set = true;
    l.on  = a[1].as<bool>();
    l.fx  = fxClamp(a[2] | 1);
    l.pal = constrain(a[3] | 0, 0, PAL_COUNT - 1);
    l.bri = constrain(a[4] | 255, 0, 255);
    l.spd = constrain(a[5] | 96, 0, 255);
    l.scl = constrain(a[6] | 128, 0, 255);
    l.c1  = (a[7] | 0xFF0000UL) & 0xFFFFFF;
    l.c2  = (a[8] | 0x00A000UL) & 0xFFFFFF;
    l.flags = a.size() > 9 ? (uint8_t)(a[9] | 0) : 0;
    const char *t = a.size() > 10 && a[10].is<const char *>() ? a[10].as<const char *>() : nullptr;
    if (t) {
      size_t n = strnlen(t, STATE_TEXT_BYTES - 1);
      l.text = (char *)malloc(n + 1);
      if (l.text) { memcpy(l.text, t, n); l.text[n] = 0; }
    }
    l.target = a.size() > 11 ? (uint32_t)(a[11] | 0UL) : 0;
    if (a.size() > 15 && fxIsText(l.fx)) for (int k = 0; k < 4; k++) l.box[k] = (int16_t)constrain(a[12 + k].as<long>(), -32767L, 32767L);
    else { l.box[0] = 1; l.box[1] = 0; l.box[2] = 1; l.box[3] = 0; }
  }
  zoneLooksId = d["zonesId"] | 0UL;
}

void zonesTo(JsonObject o) {
  JsonArray arr;
  for (int z = 0; z < ZONE_LOOKS; z++) {
    const ZoneLook &l = zoneLooks[z];
    if (!l.set) continue;
    if (arr.isNull()) arr = o["zones"].to<JsonArray>();
    JsonArray a = arr.add<JsonArray>();
    a.add(z); a.add(l.on); a.add(l.fx); a.add(l.pal); a.add(l.bri); a.add(l.spd); a.add(l.scl); a.add(l.c1); a.add(l.c2);
    a.add(l.flags);
    if (l.text) a.add(l.text); else a.add(nullptr);
    a.add(l.target);
    for (int k = 0; k < 4; k++) a.add(l.box[k]);
  }
  if (zoneLooksId) o["zonesId"] = zoneLooksId;
}

void settingsLoad() {
  defaults();

  File f = LittleFS.open("/config.json", "r");
  if (f) {
    JsonDocument d;
    if (!deserializeJson(d, f)) {
      strlcpy(cfg.name, d["name"] | cfg.name, sizeof(cfg.name));
      cfg.maxMilliamps = d["maxMilliamps"] | cfg.maxMilliamps;
      JsonObject sp = d["speaker"].as<JsonObject>();
      if (!sp.isNull()) {
        int b = sp["bclk"] | -1, l = sp["lrc"] | -1, n = sp["din"] | -1;
        if (validPin(b) && validPin(l) && validPin(n))
          cfg.speaker = {true, (int8_t)b, (int8_t)l, (int8_t)n, (uint8_t)constrain((int)(sp["vol"] | 60), 0, 100)};
      }
      JsonArray arr = d["strings"].as<JsonArray>();
      if (!arr.isNull()) {
        cfg.nStrings = 0;
        uint32_t total = 0;
        for (JsonObject s : arr) {
          if (cfg.nStrings >= MAX_STRINGS) break;
          int pin = s["pin"] | -1;
          int count = s["count"] | 0;
          const char *order = s["order"] | "GRB";
          if (!validPin(pin) || count <= 0 || !validOrder(order)) continue;
          if (total + count > MAX_LEDS) count = MAX_LEDS - total;
          if (count <= 0) break;
          StringCfg &c = cfg.strings[cfg.nStrings++];
          memset(&c, 0, sizeof c);
          c.pin = pin; c.count = count; strlcpy(c.order, order, sizeof(c.order));
          for (JsonArray r : s["off"].as<JsonArray>()) {
            if (c.nOff >= MAX_OFF || r.size() < 2) break;
            int a = r[0] | -1, k = r[1] | 0;
            if (a < 0 || a >= count || k < 1) continue;
            c.offStart[c.nOff] = a; c.offCount[c.nOff] = (uint16_t)(k < count - a ? k : count - a); c.nOff++;
          }
          int khz = s["khz"] | 0;
          c.khz = khz >= 400 && khz < 800 ? khz : 0;
          total += count;
        }
      }
    }
    f.close();
  }

  f = LittleFS.open("/state.json", "r");
  if (f) {
    JsonDocument d;
    if (!deserializeJson(d, f)) {
      st.on  = d["on"]  | st.on;
      st.fx  = d["fx"]  | st.fx;
      st.pal = d["pal"] | st.pal;
      st.bri = d["bri"] | st.bri;
      st.spd = d["spd"] | st.spd;
      st.scl = d["scl"] | st.scl;
      st.c1  = d["c1"]  | st.c1;
      st.c2  = d["c2"]  | st.c2;
      JsonArray dir = d["dir"].as<JsonArray>();
      if (dir.size() == 3) { st.hasDir = true; st.dx = dir[0]; st.dy = dir[1]; st.dz = dir[2]; }
      stateTextFrom(d);
      zonesFrom(d);
    }
    f.close();
  }
}

void configSave() {
  JsonDocument d;
  d["name"] = cfg.name;
  d["maxMilliamps"] = cfg.maxMilliamps;
  if (cfg.speaker.on) {
    JsonObject sp = d["speaker"].to<JsonObject>();
    sp["bclk"] = cfg.speaker.bclk; sp["lrc"] = cfg.speaker.lrc; sp["din"] = cfg.speaker.din; sp["vol"] = cfg.speaker.vol;
  }
  JsonArray arr = d["strings"].to<JsonArray>();
  for (int i = 0; i < cfg.nStrings; i++) {
    JsonObject s = arr.add<JsonObject>();
    s["pin"] = cfg.strings[i].pin;
    s["count"] = cfg.strings[i].count;
    s["order"] = cfg.strings[i].order;
    if (cfg.strings[i].nOff) {
      JsonArray off = s["off"].to<JsonArray>();
      for (uint8_t k = 0; k < cfg.strings[i].nOff; k++) { JsonArray r = off.add<JsonArray>(); r.add(cfg.strings[i].offStart[k]); r.add(cfg.strings[i].offCount[k]); }
    }
    if (cfg.strings[i].khz) s["khz"] = cfg.strings[i].khz;
  }
  File f = LittleFS.open("/config.json", "w");
  if (f) { serializeJson(d, f); f.close(); }
}

static void stateSave() {
  JsonDocument d;
  d["on"] = st.on; d["fx"] = st.fx; d["pal"] = st.pal; d["bri"] = st.bri;
  d["spd"] = st.spd; d["scl"] = st.scl; d["c1"] = st.c1; d["c2"] = st.c2;
  if (st.hasDir) { JsonArray dir = d["dir"].to<JsonArray>(); dir.add(st.dx); dir.add(st.dy); dir.add(st.dz); }
  stateTextTo(d.as<JsonObject>());
  zonesTo(d.as<JsonObject>());
  File f = LittleFS.open("/state.json", "w");
  if (f) { serializeJson(d, f); f.close(); }
}

void stateMarkDirty() { stateDirty = true; stateDirtyAt = millis(); }

void stateTick() {
  // Debounced so dragging a slider in the app doesn't wear the flash.
  if (stateDirty && millis() - stateDirtyAt > 5000) {
    stateDirty = false;
    stateSave();
  }
}

uint64_t nowMs() {
  struct timeval tv;
  gettimeofday(&tv, nullptr);
  return (uint64_t)tv.tv_sec * 1000ULL + (uint64_t)(tv.tv_usec / 1000);
}

uint64_t uptimeMs() { return (uint64_t)(esp_timer_get_time() / 1000); }

void setClockMs(uint64_t ms) {
  struct timeval tv;
  tv.tv_sec = (time_t)(ms / 1000ULL);
  tv.tv_usec = (suseconds_t)((ms % 1000ULL) * 1000ULL);
  settimeofday(&tv, nullptr);
}
