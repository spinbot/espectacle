// ESPectacle - a look's text effect settings as JSON (kept apart from settings.h, which the website's
// WebAssembly build of effects.cpp includes without ArduinoJson).
#pragma once
#include <ArduinoJson.h>

// Text, target and box of a look, from and to JSON ("text", "target" in wall-clock ms, "box"). Reading
// clears them when there is no "text" (a look sent by an older app: the server streams its text).
void stateTextFrom(JsonVariantConst d);
void stateTextTo(JsonObject o);
