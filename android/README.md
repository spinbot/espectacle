# ESPectacle scanner for Android

Scans props in 3D for the ESPectacle server, as the iPhone app does. Everything else (adding props, wiring,
looks, shows, schedules, firmware) is on the server's website, which works on any phone.

## Install

Download `espectacle-scanner-<version>.apk` from the
[releases](https://github.com/spinbot/espectacle/releases), open it on the phone and allow installing apps
from your browser or file manager when asked.

You need:

- A phone that supports ARCore (Google's AR, "Google Play Services for AR"): most recent mid-range and
  better Android phones. [The list](https://developers.google.com/ar/devices). The app offers to install
  Google Play Services for AR if it is missing.
- The ESPectacle server running, and the phone on the same network as the server and the controllers.

## Use

1. On the website: **Props → Add → Prop to scan**, then tick its strings (or LED ranges) under Wiring.
2. In the app: enter the server's address (e.g. `192.168.1.10:8080`) and password, then tap the prop.
3. Stand where the prop is normally seen from, with all of it in view, and tap **Scan from here**. Each LED
   lights in turn; hold steady.
4. Walk to another side, keeping the camera on the prop, and **Scan another side**. Green markers are
   located from two sides, yellow from one side plus depth, grey are estimated. Tap a marker that's in the
   wrong place to discard it.
   **Step through the LEDs** shows one LED at a time, lit on the prop with a white marker (‹ ›, *Next
   problem*, or tap another marker to jump to it). Drag the white marker onto the lit LED (or tap where it
   is), then look from another side and drag again to set how far away it is; *Looks right* takes it where
   it is. LEDs placed by hand count as good. When it has green LEDs before and after it on the wire,
   **Line up LEDs … between green …** spaces every LED between them evenly on the straight line joining the
   two (blue markers; *Undo the last line-up* takes it back). They count as estimated, so a later scan
   still tries to locate them.
5. **Save map**. The server stores it and sends the positions to the controllers.

Phones with ARCore depth can place LEDs (yellow) from a single pass; on the others every LED needs two sides.
ARCore's depth is estimated from the camera rather than measured by LiDAR, so a second side is always worth
it. Props already scanned can be topped up: tap the prop and choose **Scan the rest** to locate only the
LEDs that aren't good yet.

Settings (the button at the top right): LED brightness, detection threshold, settle time and the
furthest two neighbouring LEDs can be apart. **Flash each LED** blinks every LED three times and only
accepts it where it's seen each time: slower, but far fewer false readings from reflections.

## Build

Open the `android` folder in Android Studio, or `./gradlew assembleDebug` (JDK 17). The screens are
Jetpack Compose with Material 3 in the website's colours (`Ui.kt`, `HomeScreens.kt`, `ScanOverlay.kt`);
the scanning is ARCore.

To see every screen without a phone: open `Previews.kt` in Android Studio (Split or Design view), or
`./gradlew -Pscreens recordPaparazziDebug` for PNGs in `app/src/test/snapshots/images` (the Android
workflow uploads them as `android-screens`).

`ScanEngine.kt`, `Solver.kt` and `SpotFinder.kt` are ports of the iPhone app's `ScanEngine.swift` and
`Solver.swift`; keep them in step. The server endpoints it uses are `GET /api/scan/props`,
`GET /api/scan/props/:id` (the LEDs in scan order and how to light them) and `PUT /api/scan/props/:id/map`.

### Signing releases

GitHub Actions builds the APK on every change and attaches it to each release. To sign it with your own key
(so new versions install over old ones instead of needing an uninstall), make a key once:

```
keytool -genkeypair -v -keystore espectacle.jks -alias espectacle -keyalg RSA -keysize 2048 -validity 10000
base64 -i espectacle.jks | pbcopy        # macOS: copies it for the secret below
```

and add repository secrets (Settings → Secrets and variables → Actions): `ANDROID_KEYSTORE_BASE64`,
`ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (`espectacle`) and `ANDROID_KEY_PASSWORD`. Keep the
`.jks` file safe: losing it means users must uninstall to update.
