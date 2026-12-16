// ESPectacle - music shows. The app compiles its timeline into segments (one effect on one
// plant/zone between two times) and uploads them; playback runs on the controller's own
// uptime clock, so every controller stays in step with the music without streaming.
#pragma once
#include <Arduino.h>
#include "effects.h"

struct ShowSeg {
  uint32_t t0, t1;     // ms from the start of the show
  uint32_t p0;         // when this clip's animation started (<= t0): keeps its phase when a clip
                       // is interrupted by another track and then resumes
  uint32_t c1, c2;
  uint16_t rate;
  uint8_t  zone, fx, pal, bri, scl;
  uint8_t  frameMode;  // FRAME_* (effects.h)
  Frame    group;      // for FRAME_GROUP
  uint8_t  hasDir;     // direction of travel for moving effects
  int16_t  dx, dy, dz;
  // Text effects (firmware 1.15+, segments of 29 integers): 0 = no text given (the server streams it),
  // else 1 + its index in the show's texts. Box as in FxText (box[0] > box[1]: measure here).
  uint8_t  text;
  int16_t  box[4];
  uint32_t target;     // countdown: wall-clock seconds (0: next Christmas)
  // Brightness curve (segments of 32 integers): 0 = none, else 1 + its index in the show's curves.
  // curveMode 1: over curveSpan ms from the clip's start (p0); 2: repeating every curveSpan ms.
  uint8_t  curve, curveMode;
  uint32_t curveSpan;
  // Face mouth track (segments of 33 integers): 0 = none, else 1 + its index in the show's mouth tracks.
  uint8_t  mouth;
};

bool     showBegin(uint32_t id, uint16_t count);   // allocate; stops any playback
bool     showAdd(uint16_t idx, const ShowSeg &s);
#define  SHOW_TEXTS 64
bool     showAddText(const char *text);                // texts come with the first chunk, in order
uint8_t  showTextCount();
// Brightness curves come with the first chunk ("cv": [[point, ...], ...]); each point is
// (position 0-65535 << 8) | level 0-255, in order of position, at most SHOW_CURVE_POINTS.
#define  SHOW_CURVES 32
#define  SHOW_CURVE_POINTS 8
bool     showAddCurve(const uint32_t *points, uint8_t n);
uint8_t  showCurveCount();
// Face mouth tracks (POST /api/show/mouth, after the segments): keys (ms from the clip's start << 4) | mouth
// shape, in time order. A track can come in several parts (append).
#define  SHOW_MOUTHS 16
bool     showAddMouth(uint8_t idx, const uint32_t *keys, uint16_t n, bool append);
// A curve's level (0-255) at position u (0-65535): eased (smoothstep) between its points.
uint8_t  showCurveLevel(const uint32_t *points, uint8_t n, uint16_t u);
bool     showCommit();                             // checks the upload is complete
void     showClear();
void     showPlay(int64_t startUpMs, bool scene = false, uint32_t fromMs = 0);   // fromMs: a trimmed show begins at this show time   // uptime (ms) at which show time 0 happens; scene:
                                                    // the normal look (loops instead of ending; props with
                                                    // their own look keep it)
bool     showIsScene();                             // playing a scene
void     showStop();
bool     showPlaying();
// Blackout: all LEDs off until the app plays a show or sets a normal look again. Used while a
// show is being edited, and after a show finishes.
void     showBlackout(bool on);
bool     showBlackedOut();
uint32_t showId();
uint16_t showCount();
uint32_t showLengthMs();
size_t   showMaxSegments();                        // how many segments fit in free memory

// Prepares one context per zone for the current frame. Returns false when the show has
// finished (playback then stops by itself).
bool     showFrame(uint64_t upMs, FxCtx *ctx);
