// Pixel sniffer: works out what a captured LED data frame is (no Arduino here, so it can be tested on a PC).
//
// A capture is the time between consecutive edges on the data line, starting with the first rising edge
// after an idle (low) gap: d[0] = 0, d[1] = how long the first bit stayed high, d[2] = how long it then
// stayed low, and so on. WS2812-style signals send each bit as high-then-low, with a short high for 0 and a
// long high for 1, so the high times split into two groups.
#pragma once
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include <stdlib.h>

struct Pause { uint32_t afterBit; uint32_t ns; };        // a low much longer than a bit, inside the frame
struct OddBit { uint32_t bit; uint32_t highNs, lowNs; };  // a bit with a stretched high or low (a marker?)

struct FrameInfo {
  uint32_t edges = 0, bits = 0;            // bits = rising edges
  bool truncated = false;                  // more edges than the buffer held (timing from the stored ones)
  bool twoWidths = false;                  // high times fall into two clear groups (a WS281x-style signal)
  bool allZeros = false;                   // ... or one short width: every bit a 0 (every LED off)
  uint32_t t0h = 0, t1h = 0, threshold = 0, period = 0;   // ns (medians)
  uint32_t t0hMin = 0, t0hMax = 0, t1hMin = 0, t1hMax = 0, periodMin = 0, periodMax = 0;
  uint32_t lengthNs = 0;                   // first rising edge to last edge
  uint32_t startHighNs = 0, startLowNs = 0; // a long first pulse (a start marker, not a bit), and the low after it
  uint32_t ones = 0;
  Pause pauses[48]; uint32_t nPauses = 0, morePauses = 0;
  OddBit odd[64]; uint32_t nOdd = 0, moreOdd = 0;
  uint32_t oddEvery = 0, oddEveryCount = 0;        // the most common spacing between odd bits, and how often
  uint8_t bytes[192]; uint32_t nBytes = 0; // the first bytes, MSB first
};

static int cmpU32(const void *a, const void *b) {
  uint32_t x = *(const uint32_t *)a, y = *(const uint32_t *)b;
  return x < y ? -1 : x > y;
}

// Median of up to `n` values (sorted in place).
static uint32_t medianOf(uint32_t *v, uint32_t n) {
  if (!n) return 0;
  qsort(v, n, sizeof(uint32_t), cmpU32);
  return v[n / 2];
}

/**
 * Decodes one capture. `d` holds `stored` edge-to-edge times in CPU cycles (d[0] unused); `longGaps`
 * are the lows too long for 16 bits (index into d, cycles). `totalEdges` counts every edge seen, even
 * those that didn't fit. `mhz` = cycles per microsecond. `scratch` needs room for `stored` values.
 */
static void analyzeFrame(const uint16_t *d, uint32_t stored, uint32_t totalEdges,
                         const uint32_t *gapIdx, const uint32_t *gapCycles, uint32_t nGaps,
                         uint32_t mhz, uint32_t *scratch, FrameInfo &f) {
  f = FrameInfo();
  f.edges = totalEdges;
  f.bits = (totalEdges + 1) / 2;
  f.truncated = totalEdges > stored;
  auto ns = [&](uint32_t cycles) { return (uint32_t)((uint64_t)cycles * 1000 / mhz); };
  auto at = [&](uint32_t i) -> uint32_t {        // cycles of d[i], with the long ones from the side list
    if (d[i] != 0xFFFF) return d[i];
    for (uint32_t k = 0; k < nGaps; k++) if (gapIdx[k] == i) return gapCycles[k];
    return 0xFFFF;
  };
  // A first pulse far longer than any bit (over 3 us; WS2812 bits are under 1.5 us): a start marker.
  uint32_t first = 1;
  if (stored > 3 && ns(at(1)) > 3000) {
    f.startHighNs = ns(at(1));
    f.startLowNs = ns(at(2));
    first = 3;
    if (f.bits) f.bits--;
  }
  uint64_t total = 0;
  for (uint32_t i = 1; i < stored; i++) total += at(i);
  f.lengthNs = ns((uint32_t)(total > 0xFFFFFFFFull ? 0xFFFFFFFFull : total));

  // High times (d[1], d[3], ...): two groups?
  uint32_t nh = 0;
  for (uint32_t i = first; i < stored; i += 2) scratch[nh++] = ns(at(i));
  if (!nh) return;
  qsort(scratch, nh, sizeof(uint32_t), cmpU32);
  // 0s: the short highs (ignoring the odd glitch). 1s: highs between 1.3x and 5x a 0 - the range every
  // WS281x-family chip uses - so a few much longer highs (markers?) don't throw the split off, and a frame
  // with only a few 1s (mostly dark LEDs) still splits.
  uint32_t lo = scratch[nh / 50];
  uint32_t a = 0, b = 0; bool any = false;
  for (uint32_t k = 0; k < nh; k++) {
    if (scratch[k] > lo * 13 / 10 && scratch[k] > lo + 120 && scratch[k] <= lo * 5) { if (!any) a = k; b = k; any = true; }
  }
  f.twoWidths = any;
  if (f.twoWidths) {
    f.t1h = scratch[(a + b) / 2]; f.t1hMin = scratch[a]; f.t1hMax = scratch[b];
    f.threshold = (scratch[a] + scratch[a > 0 ? a - 1 : 0]) / 2;     // between the longest 0 and the shortest 1
    f.t0h = scratch[a / 2]; f.t0hMin = scratch[0]; f.t0hMax = a ? scratch[a - 1] : 0;
  } else {
    f.t0h = f.t1h = scratch[nh / 2]; f.t0hMin = f.t1hMin = lo; f.t0hMax = f.t1hMax = scratch[nh - 1];
    f.threshold = lo * 13 / 10;
    // Short pulses only (a WS2812 0 is 220-450 ns): every bit is a 0, so every LED is off.
    if (f.t0h < 500) { f.allZeros = true; f.threshold = f.t0h * 2 + 100; }
  }

  // Bit periods (high + the low after it), leaving out the lows that are pauses.
  uint32_t np = 0;
  for (uint32_t i = first; i + 1 < stored; i += 2) {
    uint32_t h = at(i), l = at(i + 1);
    if (l < 0xFFFF) scratch[np++] = ns(h + l);
  }
  uint32_t med = medianOf(scratch, np);
  f.period = med;
  if (np) { f.periodMin = scratch[np / 50]; f.periodMax = scratch[np - 1 - np / 50]; }

  // Pauses: lows longer than 4 bit periods.
  for (uint32_t i = first + 1; i < stored; i += 2) {
    uint32_t l = ns(at(i));
    if (med && l > med * 4) {
      if (f.nPauses < sizeof(f.pauses) / sizeof(f.pauses[0])) f.pauses[f.nPauses++] = {(i - first + 1) / 2, l};
      else f.morePauses++;
    }
  }

  // Odd bits: a high well beyond a normal 1, or a low well beyond the usual low for that kind of bit (but not
  // a pause). Markers between segments would show up here, regularly spaced.
  {
    uint32_t n0 = 0, n1 = 0;
    for (uint32_t i = first; i + 1 < stored; i += 2) {
      uint32_t h = ns(at(i)), l = ns(at(i + 1));
      if (l >= 0xFFFF * 1000 / mhz) continue;
      if (h < f.threshold) { if (n0 < 4096) scratch[n0++] = l; }
    }
    uint32_t low0 = medianOf(scratch, n0);
    for (uint32_t i = first; i + 1 < stored; i += 2) {
      uint32_t h = ns(at(i)), l = ns(at(i + 1));
      if (h >= f.threshold && n1 < 4096) scratch[n1++] = l;
    }
    uint32_t low1 = medianOf(scratch, n1);
    uint32_t hiLimit = f.twoWidths ? f.t1h * 3 / 2 + 200 : f.t0h * 3 / 2 + 200;
    for (uint32_t i = first; i < stored; i += 2) {
      uint32_t h = ns(at(i)), l = i + 1 < stored ? ns(at(i + 1)) : 0;
      uint32_t usual = h >= f.threshold ? low1 : low0;
      bool longLow = i + 1 < stored && usual && l > usual * 2 + 300 && !(med && l > med * 4);
      if (h > hiLimit || longLow) {
        uint32_t bitNo = (i - first) / 2 + 1;           // 1-based, like the pauses' "after bit"
        if (f.nOdd < sizeof(f.odd) / sizeof(f.odd[0])) f.odd[f.nOdd++] = {bitNo, h, l};
        else f.moreOdd++;
      }
    }
    // Regular spacing? The most common difference between consecutive odd bits.
    for (uint32_t k = 1; k < f.nOdd; k++) {
      uint32_t gap = f.odd[k].bit - f.odd[k - 1].bit, count = 0;
      for (uint32_t j = 1; j < f.nOdd; j++) if (f.odd[j].bit - f.odd[j - 1].bit == gap) count++;
      if (count > f.oddEveryCount) { f.oddEveryCount = count; f.oddEvery = gap; }
    }
  }

  // Bits -> bytes, MSB first.
  uint32_t bit = 0;
  for (uint32_t i = first; i < stored; i += 2, bit++) {
    bool one = ns(at(i)) >= f.threshold;
    if (one) f.ones++;
    uint32_t b = bit / 8;
    if (b >= sizeof(f.bytes)) continue;
    if (bit % 8 == 0) f.bytes[b] = 0;
    if (one) f.bytes[b] |= 0x80 >> (bit % 8);
    f.nBytes = b + 1;
  }
}

/** Writes a report of one frame (and how often frames come) with `out`. */
template <typename Out>
static void printFrame(const FrameInfo &f, uint32_t gapAfterNs, uint32_t everyNs, uint32_t idleBeforeNs, Out out, bool detail) {
  char line[200];
  snprintf(line, sizeof line, "%lu bits", (unsigned long)f.bits); out(line);
  if (f.bits % 24 == 0) { snprintf(line, sizeof line, "  = %lu LEDs x 24 bits (RGB)", (unsigned long)(f.bits / 24)); out(line); }
  if (f.bits % 32 == 0) { snprintf(line, sizeof line, "  = %lu LEDs x 32 bits (RGBW)", (unsigned long)(f.bits / 32)); out(line); }
  if (f.bits % 48 == 0) { snprintf(line, sizeof line, "  = %lu LEDs x 48 bits (16-bit colour)", (unsigned long)(f.bits / 48)); out(line); }
  if (f.bits % 24 && f.bits % 32) { snprintf(line, sizeof line, "  (not a whole number of 24- or 32-bit LEDs: %lu bits over)", (unsigned long)(f.bits % 24)); out(line); }
  out("\n");
  if (f.startHighNs) {
    snprintf(line, sizeof line, "  starts with a long high of %lu.%lu us, then low %lu.%lu us (a start marker, not counted as a bit)\n",
             (unsigned long)(f.startHighNs / 1000), (unsigned long)(f.startHighNs / 100 % 10),
             (unsigned long)(f.startLowNs / 1000), (unsigned long)(f.startLowNs / 100 % 10));
    out(line);
  }
  if (f.truncated) out("  (longer than the capture buffer: timing and bytes are from the start of the frame)\n");
  if (f.period) {
    snprintf(line, sizeof line, "  bit: %lu ns (%lu.%lu kHz, %lu-%lu ns)", (unsigned long)f.period,
             (unsigned long)(1000000 / f.period), (unsigned long)(10000000 / f.period % 10),
             (unsigned long)f.periodMin, (unsigned long)f.periodMax);
    out(line);
  }
  if (f.twoWidths) {
    snprintf(line, sizeof line, "   0 = high %lu ns (%lu-%lu), 1 = high %lu ns (%lu-%lu)\n",
             (unsigned long)f.t0h, (unsigned long)f.t0hMin, (unsigned long)f.t0hMax,
             (unsigned long)f.t1h, (unsigned long)f.t1hMin, (unsigned long)f.t1hMax);
  } else if (f.allZeros) {
    snprintf(line, sizeof line, "   every bit is a 0 (high %lu ns): all LEDs off in this frame\n", (unsigned long)f.t0h);
  } else {
    snprintf(line, sizeof line, "   every high is about the same (%lu ns, %lu-%lu): not a WS2812-style 0/1 signal - try 'r' for the raw pulses\n",
             (unsigned long)f.t0h, (unsigned long)f.t0hMin, (unsigned long)f.t0hMax);
  }
  out(line);
  snprintf(line, sizeof line, "  frame: %s%lu.%02lu ms long", f.truncated ? "at least " : "", (unsigned long)(f.lengthNs / 1000000), (unsigned long)(f.lengthNs / 10000 % 100));
  out(line);
  if (idleBeforeNs) { snprintf(line, sizeof line, ", quiet for at least %lu us before it", (unsigned long)(idleBeforeNs / 1000)); out(line); }
  if (gapAfterNs) { snprintf(line, sizeof line, ", next one %lu us after it ends", (unsigned long)(gapAfterNs / 1000)); out(line); }
  if (everyNs) { snprintf(line, sizeof line, " -> %lu.%lu frames/s", (unsigned long)(1000000000ull / everyNs), (unsigned long)(10000000000ull / everyNs % 10)); out(line); }
  out("\n");
  if (f.nPauses) {
    snprintf(line, sizeof line, "  %lu pause%s inside the frame:", (unsigned long)(f.nPauses + f.morePauses), f.nPauses + f.morePauses == 1 ? "" : "s");
    out(line);
    uint32_t shown = detail ? f.nPauses : (f.nPauses < 8 ? f.nPauses : 8);
    for (uint32_t k = 0; k < shown; k++) {
      snprintf(line, sizeof line, " after bit %lu (%lu.%lu us)", (unsigned long)f.pauses[k].afterBit,
               (unsigned long)(f.pauses[k].ns / 1000), (unsigned long)(f.pauses[k].ns / 100 % 10));
      out(line);
    }
    if (shown < f.nPauses + f.morePauses) out(" ...");
    out("\n");
    // Bits between pauses: tells a protocol that sends the frame in pieces (one per box?).
    uint32_t prev = 0; char groups[160] = ""; size_t len = 0;
    for (uint32_t k = 0; k < f.nPauses && len < sizeof groups - 16; k++) {
      len += snprintf(groups + len, sizeof groups - len, "%lu ", (unsigned long)(f.pauses[k].afterBit - prev));
      prev = f.pauses[k].afterBit;
    }
    if (!f.morePauses && len < sizeof groups - 16) snprintf(groups + len, sizeof groups - len, "%lu", (unsigned long)(f.bits - prev));
    snprintf(line, sizeof line, "  bits between pauses: %s\n", groups); out(line);
  }
  if (f.nOdd) {
    snprintf(line, sizeof line, "  %lu unusual bit%s (stretched high or low):", (unsigned long)(f.nOdd + f.moreOdd), f.nOdd + f.moreOdd == 1 ? "" : "s");
    out(line);
    uint32_t shown = detail ? f.nOdd : (f.nOdd < 6 ? f.nOdd : 6);
    for (uint32_t k = 0; k < shown; k++) {
      snprintf(line, sizeof line, " bit %lu (high %lu, low %lu ns)", (unsigned long)f.odd[k].bit,
               (unsigned long)f.odd[k].highNs, (unsigned long)f.odd[k].lowNs);
      out(line);
    }
    if (shown < f.nOdd + f.moreOdd) out(" ...");
    out("\n");
    if (f.oddEveryCount >= 2) {
      snprintf(line, sizeof line, "  they repeat every %lu bits (%lu.%lu LEDs of 24 bits) - %lu times\n", (unsigned long)f.oddEvery,
               (unsigned long)(f.oddEvery / 24), (unsigned long)(f.oddEvery % 24 * 10 / 24), (unsigned long)f.oddEveryCount);
      out(line);
    }
  }
  uint32_t px = detail ? 64 : 8;
  if (f.nBytes && (f.twoWidths || f.allZeros)) {
    out("  first bytes as 24-bit LEDs:");
    for (uint32_t i = 0; i + 2 < f.nBytes && i / 3 < px; i += 3) {
      snprintf(line, sizeof line, " %02x%02x%02x", f.bytes[i], f.bytes[i + 1], f.bytes[i + 2]); out(line);
    }
    out("\n");
    if (detail) {
      out("  first bytes as 32-bit LEDs:");
      for (uint32_t i = 0; i + 3 < f.nBytes && i / 4 < px; i += 4) {
        snprintf(line, sizeof line, " %02x%02x%02x%02x", f.bytes[i], f.bytes[i + 1], f.bytes[i + 2], f.bytes[i + 3]); out(line);
      }
      out("\n");
    }
  }
}
