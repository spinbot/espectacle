package io.github.spinbot.espectacle

import androidx.compose.runtime.Composable
import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.Paparazzi
import org.junit.Rule
import org.junit.Test

/**
 * Screenshots of every screen (the samples in Previews.kt), drawn on the computer with no phone:
 * ./gradlew -Pscreens recordPaparazziDebug writes them to app/src/test/snapshots/images. The Android
 * workflow uploads them as "android-screens".
 */
class ScreensTest {
    @get:Rule
    val paparazzi = Paparazzi(deviceConfig = DeviceConfig.PIXEL_6, theme = "android:Theme.Material.NoActionBar")

    private fun shot(name: String, content: @Composable () -> Unit) = paparazzi.snapshot(name) { content() }

    @Test fun connect() = shot("connect") { ConnectSample() }
    @Test fun connectError() = shot("connect-error") { ConnectSample(error = true) }
    @Test fun props() = shot("props") { PropsSample() }
    @Test fun propsEmpty() = shot("props-empty") { PropsSample(empty = true) }
    @Test fun scan() = scanStates.keys.forEach { shot("scan-$it") { ScanSample(it) } }
}
