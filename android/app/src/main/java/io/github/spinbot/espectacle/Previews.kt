package io.github.spinbot.espectacle

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.tooling.preview.Preview

// Every screen with made-up data: shown in Android Studio's preview pane (open this file, Split view),
// and drawn by the screenshot tests (src/screens).

private const val DEVICE = "id:pixel_6"
private const val BG = 0xFF0B0F17

internal val sampleProps = listOf(
    PropSummary("1", "Mega tree", 360, drawn = false, scanned = true, good = 360),
    PropSummary("2", "Arch 1", 50, drawn = false, scanned = true, good = 41),
    PropSummary("3", "Wreath", 60, drawn = true, scanned = false, good = 0),
    PropSummary("4", "Front hedge", 200, drawn = false, scanned = false, good = 0),
    PropSummary("5", "Star", 0, drawn = false, scanned = false, good = 0),
)

internal val scanStates = mapOf(
    "start" to EngineState(trackingOK = true, trackingMessage = ""),
    "tracking" to EngineState(trackingOK = false, trackingMessage = "Move the phone slowly to start tracking"),
    "running" to EngineState(passRunning = true, progress = 0.42f, seenThisPass = 131, trackingOK = true, trackingMessage = ""),
    "after-pass" to EngineState(passCount = 1, trackingOK = true, trackingMessage = "", resultsReady = true,
        summary = ScanSummary(total = 360, triangulated = 0, depth = 301, interpolated = 40, missing = 19)),
    "settings" to EngineState(passCount = 2, trackingOK = true, trackingMessage = "", resultsReady = true,
        summary = ScanSummary(total = 360, triangulated = 288, depth = 60, interpolated = 12, missing = 0)),
    "error" to EngineState(passCount = 1, trackingOK = true, trackingMessage = "", resultsReady = true,
        errorMessage = "Couldn't save: the server didn't answer",
        summary = ScanSummary(total = 360, triangulated = 0, depth = 330, interpolated = 30, missing = 0)),
    "step" to EngineState(passCount = 2, trackingOK = true, trackingMessage = "", resultsReady = true,
        stepLED = 16, stepQuality = Quality.INTERPOLATED, lineFrom = 12, lineTo = 21,
        summary = ScanSummary(total = 360, triangulated = 301, depth = 22, interpolated = 37, missing = 0)),
    "step-lined-up" to EngineState(passCount = 2, trackingOK = true, trackingMessage = "", resultsReady = true,
        stepLED = 16, stepQuality = Quality.INTERPOLATED, stepPlaced = true, lineFrom = 12, lineTo = 21, canUndoLine = true,
        summary = ScanSummary(total = 360, triangulated = 301, depth = 22, interpolated = 37, missing = 0)),
)

@Composable
internal fun ConnectSample(error: Boolean = false) = EspectacleTheme {
    if (error) ConnectScreen("192.168.1.20:8080", "secret", busy = false,
        error = "Couldn't connect: failed to connect to /192.168.1.20 (port 8080) after 5000ms", onConnect = { _, _ -> }, onCancel = {})
    else ConnectScreen("", "", busy = false, error = null, onConnect = { _, _ -> })
}

@Composable
internal fun PropsSample(empty: Boolean = false) = EspectacleTheme {
    PropsScreen("http://192.168.1.20:8080", if (empty) emptyList() else sampleProps, loading = false, error = null,
        onRefresh = {}, onChangeServer = {}, onPick = {})
}

/** The scan overlay over a stand-in for the camera picture. */
@Composable
internal fun ScanSample(which: String) = EspectacleTheme {
    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF2B3440), Color(0xFF151A12), Color(0xFF3A3F2C))))) {
        ScanOverlay(scanStates.getValue(which), "Mega tree", 360, keepGood = false, hasDepth = true, saving = false,
            settings = ScanSettings(), settingsOpen = which == "settings",
            onClose = {}, onToggleSettings = {}, onSettings = {}, onScan = {}, onStop = {}, onSave = {})
    }
}

@Preview(name = "Connect", device = DEVICE, showBackground = true, backgroundColor = BG)
@Composable private fun PConnect() = ConnectSample()

@Preview(name = "Connect – error", device = DEVICE, showBackground = true, backgroundColor = BG)
@Composable private fun PConnectError() = ConnectSample(error = true)

@Preview(name = "Props", device = DEVICE, showBackground = true, backgroundColor = BG)
@Composable private fun PProps() = PropsSample()

@Preview(name = "Props – none", device = DEVICE, showBackground = true, backgroundColor = BG)
@Composable private fun PPropsEmpty() = PropsSample(empty = true)

@Preview(name = "Scan – start", device = DEVICE)
@Composable private fun PScanStart() = ScanSample("start")

@Preview(name = "Scan – tracking", device = DEVICE)
@Composable private fun PScanTracking() = ScanSample("tracking")

@Preview(name = "Scan – running", device = DEVICE)
@Composable private fun PScanRunning() = ScanSample("running")

@Preview(name = "Scan – after a pass", device = DEVICE)
@Composable private fun PScanAfter() = ScanSample("after-pass")

@Preview(name = "Scan – settings", device = DEVICE)
@Composable private fun PScanSettings() = ScanSample("settings")

@Preview(name = "Scan – error", device = DEVICE)
@Composable private fun PScanError() = ScanSample("error")

@Preview(name = "Scan – stepping", device = DEVICE)
@Composable private fun PScanStep() = ScanSample("step")

@Preview(name = "Scan – after lining up", device = DEVICE)
@Composable private fun PScanStepLined() = ScanSample("step-lined-up")
