# Changelog

## Unreleased

- Settings: Download LED pictures – the spot pictures the phone apps saved from scans, as one file: each scan's data plus a picture sheet of its spots (the real LEDs in green, the rest in red). Shows how many have been collected.

## 1.16.21

- LED scanning (iPhone and Android): a small spot model on the phone picks the real LED among the bright spots in each frame, instead of always the brightest. It starts out choosing much as before and learns after each pass from that scan's results (spots that landed on LEDs seen from two sides were real), so reflections and glare that fooled one pass are passed over in the next; what it learns is kept for later scans. With the new “Save LED pictures” scan setting (off by default), a small picture of each spot considered is kept and, when the scan is saved, sent with its label to the server (data/spot-samples, not in backups) to train a better model later. GET /api/scan/spots counts them.
- LED scanning (iPhone and Android): each wire is now fitted as a whole strand. LEDs seen from only one side, or from two nearly parallel views, get their distance from their neighbours on the wire instead of a guess, so they land on the strand; a "good" LED the strand can't reach from where its neighbours are is marked for scanning again; and an LED whose views meet on the strand is counted as good. The spacing is measured from the scan (never more than the neighbour limit).

## 1.16.20

- New effect: Scope – the show's music as an oscilloscope trace, drawn by the server and streamed. Round on a disc or ring (a single ring like a wreath shows the wave as brightness around it), across on anything long; Size sets how far it swings and the colours follow the palette. The website editor previews it with the song. In a look (no music) it wobbles slowly.
- LED scanning (iPhone), placing an LED by hand: set how far away it is without walking round – Nearer / Further buttons, a two-finger drag up or down, or Snap to LiDAR (the distance LiDAR measures behind the lit LED).
- LED scanning (iPhone and Android): fewer good-looking points in the wrong place. A point seen from only two places needs them at least 15° apart, nearly parallel views are no longer trusted (a small slip put the point far along them), and a point that disagrees with what LiDAR / depth measured along its rays isn't marked good. If the neighbour limit is smaller than the LEDs' real spacing, a limit from how far apart they measured is used (and said) instead of ignoring it, so bad points are still removed.

## 1.16.19

- Face mouth track: Fill from the lyrics – add the song's lyrics in Show settings → Lyrics (Find lyrics looks them up on lrclib.net, with line times for many songs, or paste them) and the words are spelled out as mouth shapes on the notes sung in each line. A timing setting moves them if they're early or late.
- Face mouth track: Fill from the music – the mouth opens and closes with the singing over the clip (louder opens wider; bright sounds pick ee/ah, dark ones oh/oo), with a sensitivity setting. No lyrics needed.
- Show editor: a mouth track for Face clips – put mouth shapes (rest, m/b/p, ah, ee, oh, oo, f/v, l, w/q) on the clip at the playhead with buttons, or type them with the keyboard while the show plays; drag or double-click the ticks on the timeline to move or delete them. Needs the updated controller firmware (older firmware sings without it).
- New Face effect: a face on each prop (made for 20 x 20 panels) with expressions – neutral, happy, sad, surprised, angry, wink, sleepy and singing (the mouth changes every cycle, so it sings to the beat in a show). Colour 1 is the face, colour 2 the eyes and mouth; or an outline only. It blinks now and then. In looks, props' own looks, scenes and shows. Needs the updated controller firmware.

## 1.16.18

- Shows: a Music volume per show (Show settings), 0–200%, for its song on Home Assistant speakers, controllers' speakers and in the editor; over 100% boosts a quiet song, with a limiter so it doesn't distort.
- Show editor: the ruler and the music stay at the top of the timeline when you scroll through lots of tracks.

## 1.16.17

- Video effect: Start at and End at (seconds) pick the part of the video that plays, looping, in the show editor, scenes and the Look tab.
- Show editor: trim a show – set where it starts and ends in Show settings → Trim, or drag the green and red markers on the ruler. Only that part plays, on the lights, Home Assistant speakers and controller speakers; the clips outside it stay. Repeats in a schedule run straight on with the updated controller firmware (older firmware leaves a short gap).

## 1.16.16

- Controller speakers: the second song of a schedule (a show repeating) no longer goes quiet after a few seconds. Needs the updated controller firmware.
- Devices: a controller can be only a speaker, with no LED strings (remove its strings in Set up once the speaker is ticked). It plays the shows' music and gets no lights. Needs the updated controller firmware.

## 1.16.15

- Schedules and shows: a controller that can't take or start the show (unreachable, show too big for it, refused) is now named in the status message and the log instead of silently staying dark, and during a schedule it is tried again every few seconds.
- Shows: each controller now gets only the parts of a show for the props it has LEDs on (server and iPhone app), so much bigger shows fit on boards without PSRAM ("show too big: this controller fits … segments").
- Shows: a new show setting, Stream every frame from the server. When the server plays the show (schedules, Home Assistant) it draws every frame itself, with the controllers' own effects, and streams it, instead of loading the show onto them: no size limit and any firmware, but the server must keep running. Shows played from the iPhone app still load onto the controllers.
- Devices: a controller can have a speaker – an I2S amplifier such as the MAX98357A – that plays a show's music in step with its lights whenever the server plays the show (alongside any Home Assistant speaker). Set its pins and volume on the Devices tab (Set up). The server's address must be set (Settings → Firmware builds). Needs the updated controller firmware.

## 1.16.14

- Show editor (website): On the lights now lets go of the lights when you leave the Shows tab or leave the editor paused for 2 minutes. Before, it could keep the controllers showing its frame, so scheduled shows didn't appear on them. The Devices tab shows when a controller is taken over by streamed frames.

## 1.16.13

- Music on speakers: the song is always stopped when a schedule ends (it could keep playing if the speaker was slow to report it had started), and songs play once even if the speaker was left on repeat. Stopping also turns repeat off and clears the speaker's queue, so it can't start the song again.
- Props (website): Restore 3D from a backup… on a prop's card puts back just that prop's scan or shape from a backup file (optionally its place in the yard too), leaving the rest of the project as it is.
- Show editor (website): each effect can have a brightness curve – Ease in, Ease out, Ease in and out, Swell, Rise, Decay, Dip, or drag your own – over the whole effect or repeating every cycle. Shown on the timeline; the iPhone app keeps and plays them. Needs the updated controller firmware (older firmware plays the effect steady).

## 1.16.11

- Create with AI (show editor): Claude lights a show to its music, from the song's tempo, sections and hits and your props, with your direction; change it by asking, or undo. Needs an Anthropic API key in Settings → AI.
- LED scanning: a Colour scan option (iPhone and Android) lights a red, a green and a blue LED at a time, about 3x faster. Needs the updated controller firmware.
- Scene picker (website, app, Home Assistant): during a schedule it shows "Scheduled". Picking a scene or None shows it straight away until the schedule's time is up; picking Scheduled goes back to the schedule.

## 1.16.10

- Countdown: counts calendar days (9 December to Christmas is 16, not 15). With hours, minutes or seconds in the text (%h, %m, %s), %d stays whole days left. Needs the updated controller firmware.
## 1.16.9

- Schedules: much shorter pauses between shows. A show repeated with the updated firmware runs straight on with no gap; a repeated show with music asks the speaker for the song early, so it's playing when the last one ends.
## 1.16.8

- Scenes: a new Scenes tab to set what each prop (or group of props) shows, with no timeline. Pick a scene as the normal look on the Look tab (or Home Assistant's new Scene select), or add scenes to schedules alongside shows. Needs the server running; the updated controller firmware loops them smoothly.
- Website: a Lights on switch on the Look tab (like the app's Power). Off, only props that always show their own look stay lit.
- Props can always show their own look (Props tab on the website, or the prop in the app), including Countdown and Marquee, whatever the main look is. Home Assistant gets each prop's text, font, countdown date and a "keep own look" switch. Needs the updated controller firmware.

## 1.16.7

- Text is centred vertically on its letters (it used to sit high, leaving more space below). Needs the updated controller firmware.
- Text effects and messages can use a thin font (Font: Bold / Thin) as well as the bold one. Needs the updated controller firmware.
- Scrolling text (Marquee, Countdown, messages) is anti-aliased, so it glides instead of jumping an LED at a time. Needs the updated controller firmware.

## 1.16.6

- Fix: a custom countdown showed a "?" and then the "When it gets there" text straight away.

## 1.16.5

- Countdown: write your own text with variables, e.g. `%d days until Christmas!` (`%d` days, `%D` "N days", `%h` `%m` `%s`, `%t` HH:MM:SS), plus a separate message for when it gets there. Needs the updated controller firmware.
- Panel props: separate column and row spacing.
- 3D view: new Detail slider, and LEDs stay separate when you zoom in close instead of merging into a blob.

## 1.16.4

- Per-string bit speed (400–800 kHz) for strings that need a slower signal, e.g. curtains with a repeater.

## 1.16.3

- LEDs can be set always off on a string; turning them back on fits them between their neighbours without a rescan.
- LEDs that aren't on any prop stay dark.

## 1.16.2

- Android app fixes.
