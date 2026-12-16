// ESPectacle - 3D effects. All per-pixel maths is integer only: the ESP32-S2
// has no FPU, so floating point per LED per frame would be far too slow.
#pragma once
#include <Arduino.h>
#include "settings.h"

// Geometry for one LED, computed by the app and uploaded ready to use.
// x/y/z place the LED in the whole installation ("yard"); h/ang/rad are
// relative to the plant the LED is on, so spirals wrap each plant.
struct Geo {
  int16_t  x, y, z;  // yard position, centred; +-2048 == the largest half-extent. Y up.
  uint16_t h;        // height on its plant, 0..65535 (base..top)
  uint16_t ang;      // angle around its plant's axis, 0..65535 == 0..360 deg
  uint16_t rad;      // distance from its plant's axis, 0..65535 == 0..plant radius
  uint16_t d3;       // distance from the yard centre, 0..65535
  uint8_t  zone;     // which plant the LED is on (0..MAX_ZONES-1), for per-plant show tracks
  uint8_t  pad;
};

#define FX_COUNT  25
#define FX_FACE   24       // a face with expressions and a moving mouth (scale: expression, see effects.cpp)
#define FX_FIRST_VIEW 19   // effects 19.. are 2D pictures seen from a camera (dir = where it looks)
// Online effects (marquee, video...): drawn by the ESPectacle server and streamed with DDP to
// destination 2 (the "online layer"); LEDs whose effect is one of these show that layer.
#define FX_ONLINE_FIRST 200
#define FX_ONLINE_LAST  209
inline bool fxIsOnline(uint8_t fx) { return fx >= FX_ONLINE_FIRST && fx <= FX_ONLINE_LAST; }
// Text effects (firmware 1.15+): drawn here when the sender gives the text (FxParams.tx), otherwise
// streamed by the server like the other online effects. Video (201) is always streamed.
#define FX_MARQUEE   200
#define FX_VIDEO     201
#define FX_COUNTDOWN 202
inline bool fxIsText(uint8_t fx) { return fx == FX_MARQUEE || fx == FX_COUNTDOWN; }
#define TEXT_MAX   64       // characters kept and drawn (longer text is cut)
#define OTHER_ZONE 31       // LEDs on no plant: never show text
inline uint8_t fxClamp(int fx) { return (fx >= FX_ONLINE_FIRST && fx <= FX_ONLINE_LAST) ? fx : (fx < 0 ? 0 : fx >= FX_COUNT ? FX_COUNT - 1 : fx); }
#define PAL_COUNT 8
#define MAX_ZONES 32

struct Pal { uint8_t n; uint32_t c[8]; };

// A box in yard space (Q12 units, the same as Geo x/y/z) that an effect can be fitted to:
// a single plant, or a group of plants treated as one. Sent by the app.
struct Frame {
  int16_t cx, cy, cz;    // centre
  int16_t half;          // half the largest extent
  int16_t ymin, height;  // bottom and height (for "up the plant" effects)
  int16_t radius;        // furthest distance from the vertical axis through the centre
};

// How an effect uses positions:
#define FRAME_YARD     0   // as uploaded: x/y/z across the yard, height/angle per plant (Lights tab)
#define FRAME_EACH     1   // every plant animates on its own, as if it were alone
#define FRAME_GROUP    2   // the plants in the group animate as if they were one big plant

extern Frame zoneFrames[MAX_ZONES];   // one per plant, from the last geometry upload

// What a text effect shows. Only needed while fxPrepare runs (it keeps what it needs).
struct FxText {
  const char *text;      // UTF-8; "" = the default ("Merry Christmas"; a countdown's message when it ends)
  uint32_t target;       // countdown: wall-clock seconds to count down to (0: next Christmas, UTC)
  int16_t  box[4];       // the picture's extent: across min/max, up min/max (see fxPictureXY), measured by
                         // the sender over every LED that shares the picture; box[0] > box[1]: not given
  uint64_t wallMs;       // countdown: the wall clock now
};

// What to show: one effect with its settings.
struct FxParams {
  uint8_t  fx, pal, bri, scl;
  uint16_t rate;     // animation speed: one cycle takes 16777216 / rate milliseconds
  uint32_t c1, c2;   // 0xRRGGBB
  int16_t  dx, dy, dz;   // direction of travel (unit vector, 4096 == 1) for moving effects
  uint8_t  hasDir;       // 0: each effect's own default direction
  const FxText *tx;      // text effects: what to write (null: not given, so the server streams it)
  uint8_t  mouth;        // Face: 0 = the expression's own mouth, else 1 + a mouth shape (a show's mouth track)
};

// How a text picture is fitted to its LEDs (fxTextBox).
struct TextFit {
  int32_t  size8;          // picture units per font pixel, x256
  int32_t  a0, amid2, bmid2;   // left edge; middle across and up, doubled
  uint8_t  still;          // a countdown that fits: centred, not scrolling
  uint8_t  ok;
};

// Per-frame working values for one FxParams. Prepared once per frame, used for every LED.
struct FxCtx {
  uint32_t ph;       // animation phase: 65536 == one cycle
  Pal      pal;
  int32_t  swDx, swDy, swDz, swPos;
  uint32_t swCol, flash, c1, c2;
  uint8_t  fx, scl, bri;
  bool     dark;     // nothing to show (e.g. a gap in a show track)
  uint8_t  frameMode;    // FRAME_*
  Frame    group;        // for FRAME_GROUP
  bool     hasDir;
  int32_t  dx, dy, dz;   // direction of travel (Q12 unit vector)
  int32_t  ux, uy, uz;   // two unit vectors across the direction (for meteor lanes, spin angle)
  int32_t  vx, vy, vz;
  int32_t  rcx, rcy, rcz;  // ripple: this cycle's centre
  uint32_t rcol;           // ripple colour of this cycle
  int32_t  cfx, cfy, cfz;  // clouds: drift so far
  int32_t  rx, ry, rz;     // camera (2D effects): the picture's right and up, Q12 unit vectors
  int32_t  qx, qy, qz;
  // text effects (Marquee, Countdown)
  int8_t   textSlot;       // its letters (see effects.cpp); -1: no text given (use the online layer)
  uint8_t  palIdx;         // the palette number (0: colour 1 only)
  uint8_t  needBox;        // no box from the sender: the caller measures the LEDs and calls fxTextBox
  uint32_t scroll8;        // columns scrolled, x256
  uint32_t colorMs;        // ms / 40, for the palette colouring
  TextFit  fit;
  // Face: expression (0-7), drawn as an outline, eyes blinking now, the mouth shape (FACE_* visemes)
  uint8_t  faceExpr, faceOutline, faceBlink, faceMouth;
};

inline uint16_t fxRateFromSpeed(uint8_t spd) { return (uint16_t)((spd + 1) * 32); }

void     fxInit();
void     fxPrepare(FxCtx &c, const FxParams &p, uint64_t ms);   // ms: time since the effect's phase zero
uint32_t fxPixel(const FxCtx &c, const Geo &g, uint32_t globalIdx); // returns 0xRRGGBB

// Text effects: true when this context draws text itself (else the LEDs show the online layer).
inline bool fxDrawsText(const FxCtx &c) { return fxIsText(c.fx) && c.textSlot >= 0; }
inline bool fxUsesLayer(const FxCtx &c) { return fxIsOnline(c.fx) && !fxDrawsText(c); }
// An LED's place in a 2D picture (across, up), from its yard position, for measuring a picture's box.
void     fxPictureXY(const FxCtx &c, const Geo &g, int32_t &a, int32_t &b);
// Fits the text to a picture box (a0 <= a1, b0 <= b1); `f` is usually c.fit.
void     fxTextBox(const FxCtx &c, TextFit &f, int32_t a0, int32_t a1, int32_t b0, int32_t b1);
// One LED of a text picture: its colour, and whether it is part of a letter.
uint32_t fxTextPixel(const FxCtx &c, const TextFit &f, const Geo &g, bool &lit);
