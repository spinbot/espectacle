#include "show.h"
#include "settings.h"
#include <esp_heap_caps.h>

static ShowSeg *segs = nullptr;
static uint16_t count = 0, received = 0;
static uint32_t id = 0;
static bool     ready = false;
static bool     playing = false;
static bool     scene = false;         // a scene: loops, never ends
static bool     queued = false;        // the same show again, starting at queuedUp (keeps playing until then)
static int64_t  queuedUp = 0;
static int64_t  queuedAt = 0;          // when it takes over: queuedUp, or later for a trimmed show
static int64_t  startUp = 0;
static uint32_t lengthMs = 0;
static uint16_t zoneFirst[MAX_ZONES], zoneEnd[MAX_ZONES], cursor[MAX_ZONES];
static int64_t  lastT = -1;
static bool     blackout = false;
static char    *texts[SHOW_TEXTS];       // a show's texts (text effects), each its own allocation
static uint8_t  nTexts = 0;
static const char EMPTY[] = "";
static uint32_t curvePts[SHOW_CURVES][SHOW_CURVE_POINTS];   // a show's brightness curves
static uint8_t  curveLen[SHOW_CURVES];
static uint8_t  nCurves = 0;
static uint32_t *mouthKeys[SHOW_MOUTHS];                     // a show's face mouth tracks
static uint16_t mouthLen[SHOW_MOUTHS];

static void clearMouths() {
  for (int i = 0; i < SHOW_MOUTHS; i++) { free(mouthKeys[i]); mouthKeys[i] = nullptr; mouthLen[i] = 0; }
}

bool showAddMouth(uint8_t idx, const uint32_t *keys, uint16_t n, bool append) {
  if (idx >= SHOW_MOUTHS) return false;
  if (!append) { free(mouthKeys[idx]); mouthKeys[idx] = nullptr; mouthLen[idx] = 0; }
  if (!n) return true;
  uint32_t total = (uint32_t)mouthLen[idx] + n;
  if (total > 8000) return false;
  size_t bytes = total * sizeof(uint32_t);
  uint32_t *k = (uint32_t *)heap_caps_realloc(mouthKeys[idx], bytes, MALLOC_CAP_SPIRAM | MALLOC_CAP_8BIT);
  if (!k) k = (uint32_t *)realloc(mouthKeys[idx], bytes);
  if (!k) return false;
  memcpy(k + mouthLen[idx], keys, n * sizeof(uint32_t));
  mouthKeys[idx] = k;
  mouthLen[idx] = (uint16_t)total;
  return true;
}

/** The mouth shape (1 + shape, 0: none yet) of track `idx` at `ms` from its clip's start. */
static uint8_t mouthAt(uint8_t idx, int64_t ms) {
  if (idx >= SHOW_MOUTHS || !mouthLen[idx] || ms < 0) return 0;
  const uint32_t *k = mouthKeys[idx];
  int lo = 0, hi = mouthLen[idx] - 1, found = -1;
  while (lo <= hi) {
    int mid = (lo + hi) / 2;
    if ((int64_t)(k[mid] >> 4) <= ms) { found = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return found < 0 ? 0 : (uint8_t)((k[found] & 15) + 1);
}

bool showAddCurve(const uint32_t *points, uint8_t n) {
  if (nCurves >= SHOW_CURVES || n == 0 || n > SHOW_CURVE_POINTS) return false;
  for (uint8_t i = 0; i < n; i++) curvePts[nCurves][i] = points[i] & 0xFFFFFF;
  curveLen[nCurves++] = n;
  return true;
}
uint8_t showCurveCount() { return nCurves; }

uint8_t showCurveLevel(const uint32_t *pts, uint8_t n, uint16_t u) {
  if (!n) return 255;
  uint16_t u0 = pts[0] >> 8;
  if (u <= u0) return pts[0] & 0xFF;
  for (uint8_t i = 0; i + 1 < n; i++) {
    uint16_t a = pts[i] >> 8, b = pts[i + 1] >> 8;
    if (u > b) continue;
    int l0 = pts[i] & 0xFF, l1 = pts[i + 1] & 0xFF;
    if (b <= a) return l1;
    float f = (float)(u - a) / (float)(b - a);
    f = f * f * (3.0f - 2.0f * f);
    int v = l0 + (int)((l1 - l0) * f + (l1 >= l0 ? 0.5f : -0.5f));
    return (uint8_t)(v < 0 ? 0 : v > 255 ? 255 : v);
  }
  return pts[n - 1] & 0xFF;
}

static void clearTexts() {
  for (uint8_t i = 0; i < nTexts; i++) free(texts[i]);
  nTexts = 0;
}

bool showAddText(const char *t) {
  if (nTexts >= SHOW_TEXTS) return false;
  size_t n = 0;
  while (t[n] && n < TEXT_MAX * 4) n++;    // at most TEXT_MAX characters are drawn anyway
  char *c = (char *)heap_caps_malloc(n + 1, MALLOC_CAP_SPIRAM | MALLOC_CAP_8BIT);
  if (!c) c = (char *)malloc(n + 1);
  if (!c) return false;
  memcpy(c, t, n);
  c[n] = 0;
  texts[nTexts++] = c;
  return true;
}
uint8_t showTextCount() { return nTexts; }

void showClear() {
  clearTexts();
  clearMouths();
  nCurves = 0;
  free(segs);
  segs = nullptr;
  count = received = 0;
  id = 0;
  ready = playing = false;
  lengthMs = 0;
}

size_t showMaxSegments() {
  // Keep a healthy margin for WiFi and the web server.
  // Boards with PSRAM keep shows there; otherwise leave a healthy margin for WiFi and the web server.
  size_t spi = heap_caps_get_free_size(MALLOC_CAP_SPIRAM);
  if (spi > 100000) {
    size_t n = (spi - 50000) / sizeof(ShowSeg);
    return n > 65535 ? 65535 : n;
  }
  size_t freeBytes = ESP.getFreeHeap() + (segs ? (size_t)count * sizeof(ShowSeg) : 0);
  return freeBytes > 40000 ? (freeBytes - 40000) / sizeof(ShowSeg) : 0;
}

bool showBegin(uint32_t newId, uint16_t n) {
  showClear();
  if (n == 0 || n > showMaxSegments()) return false;
  segs = (ShowSeg *)heap_caps_malloc((size_t)n * sizeof(ShowSeg), MALLOC_CAP_SPIRAM | MALLOC_CAP_8BIT);
  if (!segs) segs = (ShowSeg *)malloc((size_t)n * sizeof(ShowSeg));
  if (!segs) return false;
  count = n;
  id = newId;
  return true;
}

bool showAdd(uint16_t idx, const ShowSeg &s) {
  if (!segs || idx >= count || idx != received) return false;   // chunks must arrive in order
  if (s.zone >= MAX_ZONES || s.t1 <= s.t0 || s.p0 > s.t0) return false;
  if (s.text > nTexts || s.curve > nCurves) return false;
  if (idx > 0) {
    const ShowSeg &p = segs[idx - 1];
    // Sorted by zone, then time, without overlaps inside a zone.
    if (s.zone < p.zone || (s.zone == p.zone && s.t0 < p.t1)) return false;
  }
  segs[idx] = s;
  received++;
  return true;
}

bool showCommit() {
  if (!segs || received != count) { showClear(); return false; }
  for (int z = 0; z < MAX_ZONES; z++) zoneFirst[z] = zoneEnd[z] = 0;
  lengthMs = 0;
  for (uint16_t i = 0; i < count; i++) {
    uint8_t z = segs[i].zone;
    if (zoneEnd[z] == 0) zoneFirst[z] = i;
    zoneEnd[z] = i + 1;
    if (segs[i].t1 > lengthMs) lengthMs = segs[i].t1;
  }
  ready = true;
  return true;
}

void showPlay(int64_t start, bool isScene, uint32_t fromMs) {
  if (!ready) return;
  // The show playing again from a moment still to come (a schedule repeating it): carry on until then,
  // so it runs straight on with no dark gap. (A trimmed show begins fromMs into its time.)
  if (playing && !scene && !isScene && start + (int64_t)fromMs > (int64_t)uptimeMs()) {
    queued = true;
    queuedUp = start;
    queuedAt = start + (int64_t)fromMs;
    blackout = false;
    return;
  }
  queued = false;
  startUp = start;
  lastT = -1;
  playing = true;
  scene = isScene;
  blackout = false;
}
bool showIsScene() { return playing && scene; }

void showStop()          { playing = false; queued = false; }
void showBlackout(bool on) { blackout = on; }
bool showBlackedOut()    { return blackout; }
bool showPlaying()       { return playing; }
uint32_t showId()        { return ready ? id : 0; }
uint16_t showCount()     { return ready ? count : 0; }
uint32_t showLengthMs()  { return ready ? lengthMs : 0; }

bool showFrame(uint64_t upMs, FxCtx *ctx) {
  if (queued && (int64_t)upMs >= queuedAt) { startUp = queuedUp; queued = false; lastT = -1; }   // the repeat starts
  int64_t elapsed = (int64_t)upMs - startUp;
  int64_t t = elapsed;
  if (scene && lengthMs && t >= (int64_t)lengthMs) t %= (int64_t)lengthMs;      // a scene loops
  else if (t >= (int64_t)lengthMs) {
    if (queued) { for (int z = 0; z < MAX_ZONES; z++) ctx[z].dark = true; return true; }   // dark until the repeat
    playing = false; blackout = true; return false;                            // ends dark
  }

  if (t < lastT) lastT = -1;            // jumped backwards: search from the start again
  if (lastT < 0) for (int z = 0; z < MAX_ZONES; z++) cursor[z] = zoneFirst[z];
  lastT = t;

  for (int z = 0; z < MAX_ZONES; z++) {
    ctx[z].dark = true;
    if (t < 0 || zoneEnd[z] == 0) continue;     // before the start (lead-in) or nothing for this zone
    uint16_t &k = cursor[z];
    while (k < zoneEnd[z] && (int64_t)segs[k].t1 <= t) k++;
    if (k >= zoneEnd[z] || (int64_t)segs[k].t0 > t) continue;   // gap
    const ShowSeg &s = segs[k];
    int64_t clipMs = (scene ? elapsed : t) - s.p0;
    uint8_t bri = s.bri;
    if (s.curve && s.curveSpan) {
      // Where the clip is along its curve: once over the clip, or every cycle.
      int64_t span = s.curveSpan, at = clipMs < 0 ? 0 : clipMs;
      if (s.curveMode == 2) at %= span;
      else if (at > span) at = span;
      uint16_t u = (uint16_t)(at * 65535 / span);
      bri = (uint8_t)(((uint16_t)s.bri * showCurveLevel(curvePts[s.curve - 1], curveLen[s.curve - 1], u) + 127) / 255);
    }
    FxParams p = {s.fx, s.pal, bri, s.scl, s.rate, s.c1, s.c2, s.dx, s.dy, s.dz, s.hasDir, nullptr};
    if (s.mouth && s.fx == FX_FACE) p.mouth = mouthAt(s.mouth - 1, clipMs);
    FxText tx;
    if (s.text && fxIsText(s.fx)) {
      tx.text = s.text <= nTexts ? texts[s.text - 1] : EMPTY;
      tx.target = s.target;
      for (int i = 0; i < 4; i++) tx.box[i] = s.box[i];
      tx.wallMs = nowMs();
      p.tx = &tx;
    }
    // Each clip starts its animation from phase 0; a scene's keep running smoothly through its loop.
    fxPrepare(ctx[z], p, (uint64_t)clipMs);
    ctx[z].frameMode = s.frameMode;
    ctx[z].group = s.group;
  }
  return true;
}
