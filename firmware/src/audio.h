// ESPectacle - a speaker on the controller (an I2S amplifier such as the MAX98357A) playing a show's music.
// The server decodes the song to mono 16-bit PCM and the controller fetches it over HTTP, buffers a few
// seconds and plays it against its own show clock (uptime), so it stays in step with the lights.
#pragma once
#include <Arduino.h>

#define AUDIO_RATE 22050

struct SpeakerCfg {
  bool    on;
  int8_t  bclk, lrc, din;   // GPIOs: bit clock, word select (LRC), data in
  uint8_t vol;              // 0-100
};

// Starts (or restarts, after a config change) the speaker. Nothing happens while cfg.on is false.
void audioBegin(const SpeakerCfg &cfg);
// Plays the PCM at `url` (fetched from `&from=<sample>` on) so that its sample 0 sounds at uptime
// `startUp` (ms). The same url again only moves it (the lights were lined up again). queue: play it after
// the current one (a show repeating back to back).
// fromSample: a trimmed show's music starts that far in (sample 0 still sounds at startUp).
// toSample: and ends there (0: at the end of the song).
void audioPlay(const char *url, int64_t startUp, bool queue, uint32_t fromSample = 0, uint32_t toSample = 0);
void audioStop();
void audioVolume(uint8_t vol);
bool audioPlaying();
bool audioReady();          // the speaker is set up and running
