# Pixel sniffer

A small ESP32 firmware that listens to an addressable-LED data line and prints what it sees over the USB
console: the bit timing (and so the chip family), how many bits and LEDs each frame has, how often frames
come and the gap between them, any pauses inside a frame (protocols that send the frame in pieces), and
the first LEDs' bytes. Use it to see what a commercial controller sends, so ESPectacle can match it.

## Wiring

The data line is 5 V (sometimes 12 V); an ESP32 pin takes 3.3 V at most, so go through a voltage divider:

```
data line ──[ 10 kΩ ]──┬── GPIO 5
                       └──[ 20 kΩ ]── GND      (5 V line; for 12 V use 10 kΩ and 3.3 kΩ)
LED supply GND ─────────── ESP32 GND           (the grounds must be joined)
```

Check the supply voltage on the controller's label or with a meter first. Tap the line, with the curtain
connected and running as normal, at the place you want to see:

- between the controller and the first box: what the controller sends
- between the first and second box: what the first box's relay passes on

and compare the two, with the supplied controller and then with an ESPectacle controller.

## Build, flash, read

With [PlatformIO](https://platformio.org/) (VS Code extension or `pip install platformio`):

```
cd tools/pixel-sniffer
pio run -e lolin_s2_mini -t upload      # or -e esp32-s3 / -e esp32dev
pio device monitor
```

A frame report looks like:

```
7200 bits  = 300 LEDs x 24 bits (RGB)
  bit: 1250 ns (800.0 kHz, 1166-1333 ns)   0 = high 350 ns (300-400), 1 = high 700 ns (650-750)
  frame: 8.99 ms long, quiet for at least 300 us before it, next one 6000 us after it ends -> 60.0 frames/s
  first bytes as 24-bit LEDs: ff0030 1020ab 102030 ...
```

then a one-line summary each second, and a full report again whenever the frame's shape changes.

Commands (type, then Enter): `d` detailed report of the next frame, `r` the raw high/low times of the next
frame, `s` summary (default), `q` quiet, `p<n>` listen on GPIO n, `i<us>` how long the line must be quiet
to end a frame (default 50; raise it if you see lots of short frames: some protocols pause longer than
that inside a frame), `h` help.

## Sending test frames

To find which part of the signal a curtain cares about, the sniffer can also send. Flash it onto an
ESPectacle controller (its LED output, GPIO 16, has the level shifter), plug the curtain in, and type:

```
t 400 800 60        400 LEDs, 800 kHz, 60 frames/s: like ESPectacle
t 400 800 4         the same, but only 4 frames/s (long gaps between frames)
t 400 680 60        a slower bit rate
t 400 680 4         like the curtain's own controller
t 400 800 60 5000   at least 5 ms quiet between frames
t                   stop (and listen again)
```

Each frame is a dim blue background with a red dot that moves one LED per frame, so you can see whether it
makes it through every box. `o<n>` sends on GPIO n instead of 16. It doesn't listen while sending.

It times edges with the CPU's cycle counter with interrupts off, so it resolves about 50–100 ns: enough
for WS2812-style chips (800 kHz) and slower ones. Frames longer than its buffer (thousands of LEDs) are
counted in full, with timing and bytes from the start of the frame.
