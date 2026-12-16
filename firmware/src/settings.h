// ESPectacle - shared types and persistent settings
#pragma once
#include <Arduino.h>
#include "audio.h"

#define FW_VERSION   "1.16.14"
#define MAX_STRINGS  4
#define MAX_LEDS     1500
#ifndef DEFAULT_LED_PIN
#define DEFAULT_LED_PIN 16
#endif

#define MAX_OFF 8                     // disabled runs per string

struct StringCfg {
  uint8_t  pin;
  uint16_t count;
  char     order[5];   // byte order on the wire: any of RGB ("GRB", "RGB"...) or RGBW ("GRBW", "WBRG"...)
  // LEDs that are always off (a lead-in run, LEDs hidden behind something): first index and how many.
  uint8_t  nOff;
  uint16_t offStart[MAX_OFF], offCount[MAX_OFF];
  // Bit speed on the wire in kHz (400-800; 0 = the usual 800). Some repeaters, e.g. in curtain lights, need 650.
  uint16_t khz;
};

/** A string's bit speed in kHz. */
inline uint16_t stringKhz(const StringCfg &c) { return c.khz >= 400 && c.khz <= 800 ? c.khz : 800; }

/** Whether LED i of a string is one of its disabled LEDs. */
inline bool stringLedOff(const StringCfg &c, uint16_t i) {
  for (uint8_t k = 0; k < c.nOff; k++) if (i >= c.offStart[k] && i - c.offStart[k] < c.offCount[k]) return true;
  return false;
}

struct Config {
  char      name[33];
  uint8_t   nStrings;
  StringCfg strings[MAX_STRINGS];
  uint16_t  maxMilliamps;   // 0 = no limit
  SpeakerCfg speaker;       // an I2S amplifier (MAX98357A) playing shows' music; off unless set
};

#define STATE_TEXT_BYTES 257          // 64 characters of UTF-8 (TEXT_MAX in effects.h)

struct State {
  bool     on;
  uint8_t  fx;    // effect id
  uint8_t  pal;   // palette id
  uint8_t  bri;   // master brightness 0..255
  uint8_t  spd;   // speed 0..255
  uint8_t  scl;   // scale / size / density 0..255
  uint32_t c1;    // 0xRRGGBB
  uint32_t c2;
  bool     hasDir;          // direction of travel for moving effects (else each effect's default)
  int16_t  dx, dy, dz;      // unit vector, 4096 == 1
  // Text effects (Marquee, Countdown; firmware 1.15+). Without text from the sender (an older app) the
  // server streams the effect, as before.
  bool     hasText;
  char     text[STATE_TEXT_BYTES];   // UTF-8
  uint32_t target;          // countdown: wall-clock seconds (0: next Christmas)
  int16_t  box[4];          // the picture's extent, measured by the sender (box[0] > box[1]: not given)
};

// A prop's own look (firmware 1.16+; Home Assistant's per-prop lights, set by the server with
// POST /api/zones). The LEDs of a zone with one ignore the main look `st`; shows still take over everything.
// A plain look change (POST /api/state without "keepZones") clears them, except fixed ones (with
// "zoneText" in /api/info: a look the prop keeps until it's taken off it), which can also be Marquee or Countdown.
#define ZONE_LOOKS 32                 // MAX_ZONES (effects.h)
#define ZONE_FIXED 1                  // ZoneLook flags
struct ZoneLook {
  bool     set;                       // has its own look (else it follows st)
  bool     on;
  uint8_t  fx, pal, bri, spd, scl;    // bri: a share of the master brightness (st.bri)
  uint8_t  flags;                     // ZONE_FIXED
  uint32_t c1, c2;
  char    *text;                      // text effects: the text (heap; null: none, the default), its countdown
  uint32_t target;                    // target (wall-clock seconds, 0: next Christmas, UTC) and picture box
  int16_t  box[4];                    // (box[0] > box[1]: not given, measured here)
};

extern Config   cfg;
extern State    st;
extern ZoneLook zoneLooks[ZONE_LOOKS];
extern uint32_t zoneLooksId;          // the server's id for the current set (0: none)
extern String deviceId;     // last 3 MAC bytes, hex

bool   validPin(int pin);    // GPIOs that are safe for LED data on this chip
bool   validOrder(const char *o);
void   settingsLoad();
void   configSave();
void   stateMarkDirty();    // saved to flash a few seconds after the last change
void   stateTick();
uint64_t nowMs();           // shared "tree clock" in ms (wall clock once synced)
uint64_t uptimeMs();        // monotonic ms since boot (never jumps; used for shows)
void   setClockMs(uint64_t ms);
