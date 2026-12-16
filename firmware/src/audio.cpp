#include "audio.h"
#include "settings.h"
#include <HTTPClient.h>
#include <driver/i2s.h>
#include <esp_heap_caps.h>

// One task (on the core WiFi uses, away from the LEDs) fetches and plays. Each song is a track: the PCM at
// a url whose sample 0 sounds at startUp. A ring buffer holds the current track's samples (then, once it
// has all of them, the next one's). Before writing to the amplifier the task compares where the track is
// with where the show clock says it should be: early, it plays silence; late, it skips samples. So it
// starts on time, follows the lights when they're moved, and recovers from WiFi hiccups.

static const i2s_port_t PORT = I2S_NUM_0;
static const int DMA_COUNT = 8, DMA_LEN = 256;                 // ~93 ms queued in the DMA
static const int64_t TOL = AUDIO_RATE * 25 / 1000;            // within 25 ms: leave it
static const int CHUNK = 256;                                  // frames per write

struct Track { char url[200]; int64_t startUp; uint32_t from, to; };

// Requests from the web server (other core), picked up by the task.
static SemaphoreHandle_t lock = nullptr;
static Track    reqTrack;
static bool     reqQueue = false;
static uint32_t reqGen = 0, cfgGen = 0;
static bool     reqStop = false;
static SpeakerCfg want = {false, -1, -1, -1, 60};
static volatile uint8_t volume = 60;
static volatile bool playingNow = false, readyNow = false;

// The task's own state.
static int16_t *ring = nullptr;
static size_t   cap = 0, head = 0, count = 0;
static Track    cur, nxt;
static bool     hasCur = false, hasNext = false;
static bool     curEOF = false, nextEOF = false;
static size_t   curIn = 0, nextIn = 0;          // samples in the ring belonging to each
static int64_t  writePos = 0;                    // cur's sample index of the next sample played
static int64_t  nextFrom = 0;
static HTTPClient http;
static WiFiClient *stream = nullptr;
static int      fetching = -1;                   // 0: cur, 1: next, -1: none
static int32_t  fetchLeft = -1;                  // bytes still to come (-1: unknown)
static int      oddByte = -1;
static bool     installed = false;

static void closeFetch() {
  if (fetching >= 0) http.end();
  stream = nullptr;
  fetching = -1;
  fetchLeft = -1;
  oddByte = -1;
}

static void clearAll() {
  closeFetch();
  hasCur = hasNext = curEOF = nextEOF = false;
  head = count = curIn = nextIn = 0;
  if (installed) i2s_zero_dma_buffer(PORT);
}

static void install(const SpeakerCfg &c) {
  if (installed) { i2s_driver_uninstall(PORT); installed = false; }
  readyNow = false;
  if (!c.on || c.bclk < 0 || c.lrc < 0 || c.din < 0) return;
  i2s_config_t ic = {};
  ic.mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_TX);
  ic.sample_rate = AUDIO_RATE;
  ic.bits_per_sample = I2S_BITS_PER_SAMPLE_16BIT;
  ic.channel_format = I2S_CHANNEL_FMT_RIGHT_LEFT;          // the same sample on both: the MAX98357A mixes (L+R)/2
  ic.communication_format = I2S_COMM_FORMAT_STAND_I2S;
  ic.dma_buf_count = DMA_COUNT;
  ic.dma_buf_len = DMA_LEN;
  ic.use_apll = false;
  ic.tx_desc_auto_clear = true;                            // silence, not a buzz, when it runs dry
  if (i2s_driver_install(PORT, &ic, 0, nullptr) != ESP_OK) return;
  i2s_pin_config_t pc = {};
  pc.mck_io_num = I2S_PIN_NO_CHANGE;
  pc.bck_io_num = c.bclk;
  pc.ws_io_num = c.lrc;
  pc.data_out_num = c.din;
  pc.data_in_num = I2S_PIN_NO_CHANGE;
  if (i2s_set_pin(PORT, &pc) != ESP_OK) { i2s_driver_uninstall(PORT); return; }
  i2s_zero_dma_buffer(PORT);
  installed = true;
  readyNow = true;
}

static void push(int16_t s, bool forNext) {
  if (count >= cap) return;
  ring[(head + count) % cap] = s;
  count++;
  if (forNext) nextIn++; else curIn++;
}

static bool openFetch(int which) {
  const Track &t = which == 0 ? cur : nxt;
  int64_t from = which == 0 ? writePos + (int64_t)curIn : nextFrom + (int64_t)nextIn;
  if (from < 0) from = 0;
  String u = String(t.url) + (strchr(t.url, '?') ? "&" : "?") + "from=" + String((long)from);
  http.setReuse(false);
  http.setTimeout(4000);
  if (!http.begin(u)) return false;
  int code = http.GET();
  if (code != 200) { http.end(); return false; }
  stream = http.getStreamPtr();
  fetchLeft = http.getSize();
  fetching = which;
  oddByte = -1;
  return true;
}

/** Reads what has arrived into the ring. */
static void fetchTick() {
  if (fetching < 0) {
    static uint32_t lastTry = 0;
    if (millis() - lastTry < 500) return;          // (not hammering the server after a failure)
    int which = hasCur && !curEOF ? 0 : hasNext && !nextEOF && curEOF ? 1 : -1;
    if (which < 0 || count >= cap - 1024) return;
    lastTry = millis();
    if (!openFetch(which)) return;
  }
  bool forNext = fetching == 1;
  uint8_t buf[1024];
  int budget = 4;
  while (budget-- > 0 && stream) {
    size_t room = (cap - count) * 2;
    if (room < 2) break;
    int avail = stream->available();
    if (avail <= 0) break;
    int n = stream->read(buf, (size_t)min((size_t)avail, min(sizeof(buf), room)));
    if (n <= 0) break;
    if (fetchLeft > 0) fetchLeft -= n;
    int i = 0;
    if (oddByte >= 0 && n > 0) { push((int16_t)(oddByte | (buf[0] << 8)), forNext); oddByte = -1; i = 1; }
    for (; i + 1 < n; i += 2) push((int16_t)(buf[i] | (buf[i + 1] << 8)), forNext);
    if (i < n) oddByte = buf[i];
  }
  bool done = fetchLeft == 0 || (stream && !stream->connected() && stream->available() <= 0);
  if (done) {
    if (forNext) nextEOF = true; else curEOF = true;
    closeFetch();
  }
}

static int16_t pop() {
  int16_t s = ring[head];
  head = (head + 1) % cap;
  count--;
  curIn--;
  writePos++;
  return s;
}

/** Writes the next stretch to the amplifier (blocks while the DMA is full, which paces the task). */
static void playTick() {
  static int16_t out[CHUNK * 2];
  if (!hasCur) { playingNow = false; vTaskDelay(pdMS_TO_TICKS(10)); return; }
  // A trimmed song's end: the rest of it goes.
  if (cur.to && writePos >= (int64_t)cur.to && !(curEOF && curIn == 0)) {
    if (fetching == 0) closeFetch();
    head = (head + curIn) % cap; count -= curIn; curIn = 0;
    curEOF = true;
  }
  // Its samples are all played: the next track, or the end.
  if (curEOF && curIn == 0) {
    if (hasNext) {
      cur = nxt; hasNext = false;
      curIn = nextIn; nextIn = 0; curEOF = nextEOF; nextEOF = false;
      writePos = nextFrom;
      if (fetching == 1) fetching = 0;           // its download carries on, now as the current track's
    } else {
      hasCur = false;
      playingNow = false;
      i2s_zero_dma_buffer(PORT);
      return;
    }
  }
  playingNow = true;
  int64_t target = ((int64_t)uptimeMs() - cur.startUp) * AUDIO_RATE / 1000 + DMA_COUNT * DMA_LEN;
  int64_t diff = writePos - target;
  int n = 0;
  if (diff < -TOL) {
    // Late (the lights moved, or the WiFi stalled): skip ahead. Far behind what's fetched: fetch from there.
    int64_t skip = -diff;
    if (fetching == 0 && skip > (int64_t)curIn + AUDIO_RATE) {
      closeFetch();
      head = count = curIn = 0;
      writePos = target + AUDIO_RATE / 2;        // a little ahead: it buffers, then plays on time
      return;
    }
    while (skip-- > 0 && curIn > 0) pop();
    if (curIn == 0) { vTaskDelay(pdMS_TO_TICKS(5)); return; }
  }
  if (diff > TOL || target < 0) {
    n = (int)min<int64_t>(CHUNK, max<int64_t>(diff, 1));       // early: silence until it's time
    memset(out, 0, n * 4);
  } else if (curIn == 0) {
    n = CHUNK / 4;                                               // waiting for data: a moment of silence
    memset(out, 0, n * 4);
  } else {
    int gain = (int)volume * volume * 32768 / 10000;             // 0-100, squared (sounds even)
    n = (int)min<size_t>(CHUNK, curIn);
    for (int i = 0; i < n; i++) {
      int16_t s = (int16_t)(((int32_t)pop() * gain) >> 15);
      out[i * 2] = s; out[i * 2 + 1] = s;
    }
  }
  size_t written = 0;
  i2s_write(PORT, out, n * 4, &written, pdMS_TO_TICKS(100));
}

static void task(void *) {
  uint32_t seenGen = 0, seenCfg = 0;
  for (;;) {
    // New settings, or a new request.
    xSemaphoreTake(lock, portMAX_DELAY);
    bool cfgChanged = seenCfg != cfgGen;
    SpeakerCfg c = want;
    bool newReq = seenGen != reqGen, stop = reqStop, queue = reqQueue;
    Track t = reqTrack;
    seenCfg = cfgGen; seenGen = reqGen;
    xSemaphoreGive(lock);
    if (cfgChanged) { clearAll(); install(c); }
    if (newReq && stop) clearAll();
    else if (newReq && installed) {
      if (hasCur && !queue && strcmp(t.url, cur.url) == 0 && llabs(t.startUp - cur.startUp) < 10000) {
        cur.startUp = t.startUp;                       // the same song, moved: playTick follows
      } else if (hasCur && queue) {
        if (hasNext && fetching == 1) closeFetch();
        nxt = t; hasNext = true; nextEOF = false; nextIn = 0; nextFrom = t.from;
        // (anything of an earlier queued track in the ring goes: only the current one's samples stay)
        count = curIn;
      } else {
        clearAll();
        cur = t; hasCur = true;
        int64_t late = ((int64_t)uptimeMs() - t.startUp) * AUDIO_RATE / 1000;
        writePos = late > 0 ? late + AUDIO_RATE / 2 : 0;      // joining late: from a little ahead of now
        if (writePos < (int64_t)t.from) writePos = t.from;      // (a trimmed show: from its start)
      }
    }
    if (!installed) { vTaskDelay(pdMS_TO_TICKS(50)); continue; }
    if (ring) fetchTick();
    playTick();
  }
}

void audioBegin(const SpeakerCfg &c) {
  if (!lock) {
    lock = xSemaphoreCreateMutex();
    // About 6 s of audio in PSRAM (2 s without).
    size_t want6 = AUDIO_RATE * 6;
    ring = (int16_t *)heap_caps_malloc(want6 * 2, MALLOC_CAP_SPIRAM | MALLOC_CAP_8BIT);
    cap = ring ? want6 : 0;
    if (!ring) { ring = (int16_t *)malloc(AUDIO_RATE * 2 * 2); cap = ring ? AUDIO_RATE * 2 : 0; }
    xTaskCreatePinnedToCore(task, "audio", 8192, nullptr, 3, nullptr, 0);
  }
  xSemaphoreTake(lock, portMAX_DELAY);
  want = c;
  volume = c.vol;
  cfgGen++;
  xSemaphoreGive(lock);
}

void audioPlay(const char *url, int64_t startUp, bool queue, uint32_t fromSample, uint32_t toSample) {
  if (!lock) return;
  xSemaphoreTake(lock, portMAX_DELAY);
  strlcpy(reqTrack.url, url, sizeof(reqTrack.url));
  reqTrack.startUp = startUp;
  reqTrack.from = fromSample;
  reqTrack.to = toSample;
  reqQueue = queue;
  reqStop = false;                     // (the latest request wins)
  reqGen++;
  xSemaphoreGive(lock);
}

void audioStop() {
  if (!lock) return;
  xSemaphoreTake(lock, portMAX_DELAY);
  reqStop = true;
  reqGen++;
  xSemaphoreGive(lock);
}

void audioVolume(uint8_t v) { volume = v > 100 ? 100 : v; }
bool audioPlaying() { return playingNow; }
bool audioReady() { return readyNow; }
