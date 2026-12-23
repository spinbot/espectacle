package io.github.spinbot.espectacle

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt

// What's drawn over the camera while scanning. Plain state in, callbacks out (ScanActivity owns the
// camera, ARCore and the ScanEngine), so the screenshot tests can draw it too.

private val glass = Color(0xE6111827)          // the website's panel colour, mostly opaque
private val glassLine = Color(0x66263045)

/** What to tell the user, from where the scan is. */
fun instructionsFor(s: EngineState, keepGood: Boolean, hasDepth: Boolean): String {
    val sum = s.summary
    return when {
        s.passRunning -> "Hold steady and keep the whole prop in view. ${s.seenThisPass} LEDs seen so far."
        s.passCount == 0 && keepGood -> "Only LEDs without a good position are scanned, plus a few good ones so the scan can be lined " +
            "up with the saved one. Stand where some of those are visible."
        s.passCount == 0 && hasDepth -> "Stand where the prop is normally viewed from, far enough back to fit all of it in view, then start the first pass."
        s.passCount == 0 -> "This phone has no depth sensing, so each LED must be seen from at least two sides. Start in front of the prop with all of it in view."
        sum.triangulated == sum.total -> "Every LED is located from two sides. Save the map."
        sum.measured == sum.total -> "Every LED located. Scan another side to turn the yellow ones green (green ones are skipped), or save."
        else -> "Walk to another side of the prop, keeping the camera on it as you move, and scan again. Only LEDs that aren't green " +
            "yet are lit. Tap a marker in the wrong place to discard it."
    }
}

@Composable
fun ScanOverlay(
    state: EngineState,
    name: String?,
    leds: Int,
    keepGood: Boolean,
    hasDepth: Boolean,
    saving: Boolean,
    settings: ScanSettings,
    settingsOpen: Boolean,
    onClose: () -> Unit,
    onToggleSettings: () -> Unit,
    onSettings: (ScanSettings) -> Unit,
    onScan: () -> Unit,
    onStop: () -> Unit,
    onSave: () -> Unit,
    step: StepActions = StepActions(),
) {
    Column(Modifier.fillMaxSize().safeDrawingPadding().padding(12.dp)) {
        // top: close, tracking, settings
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            RoundButton(onClose) { Icon(Icons.Filled.Close, contentDescription = "Close") }
            Box(Modifier.weight(1f), contentAlignment = Alignment.Center) {
                if (state.trackingMessage.isNotEmpty()) {
                    Surface(color = Color(0xCC000000), shape = RoundedCornerShape(50)) {
                        Row(Modifier.padding(horizontal = 14.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                            Dot(if (state.trackingOK) Palette.good else Palette.warn, 8.dp)
                            Spacer(Modifier.width(8.dp))
                            Text(state.trackingMessage, style = MaterialTheme.typography.bodySmall, color = Color.White)
                        }
                    }
                }
            }
            RoundButton(onToggleSettings, active = settingsOpen) { Icon(Icons.Filled.Settings, contentDescription = "Scan settings") }
        }

        Spacer(Modifier.weight(1f))

        Column(Modifier.align(Alignment.CenterHorizontally).widthIn(max = 560.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            AnimatedVisibility(settingsOpen && !state.passRunning && state.stepLED < 0) { SettingsPanel(settings, onSettings) }
            if (state.stepLED >= 0 && !state.passRunning) StepPanel(state, step)
            else MainPanel(state, name, leds, keepGood, hasDepth, saving, settings, onSettings, onScan, onStop, onSave, step)
        }
    }
}

@Composable
private fun RoundButton(onClick: () -> Unit, active: Boolean = false, icon: @Composable () -> Unit) = IconButton(
    onClick = onClick,
    modifier = Modifier.size(44.dp),
    colors = IconButtonDefaults.iconButtonColors(
        containerColor = if (active) Palette.accentDim else Color(0xCC000000),
        contentColor = if (active) Palette.accent else Color.White),
    content = icon,
)

@Composable
private fun Panel(content: @Composable () -> Unit) = Surface(
    color = glass, shape = MaterialTheme.shapes.large, border = BorderStroke(1.dp, glassLine), modifier = Modifier.fillMaxWidth(),
) { Column(Modifier.padding(16.dp)) { content() } }

@Composable
private fun MainPanel(
    s: EngineState, name: String?, leds: Int, keepGood: Boolean, hasDepth: Boolean, saving: Boolean,
    settings: ScanSettings, onSettings: (ScanSettings) -> Unit, onScan: () -> Unit, onStop: () -> Unit, onSave: () -> Unit,
    step: StepActions,
) = Panel {
    val sum = s.summary
    Row(verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(name ?: "Loading…", style = MaterialTheme.typography.titleMedium)
            if (name != null) Text("$leds LEDs", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        if (s.passRunning || s.passCount > 0) {
            StatusPill(if (s.passRunning) "Pass ${s.passCount + 1}" else "${s.passCount} pass${if (s.passCount == 1) "" else "es"}",
                if (s.passRunning) Palette.accent else Palette.muted)
        }
    }
    Spacer(Modifier.height(8.dp))
    Text(instructionsFor(s, keepGood, hasDepth), style = MaterialTheme.typography.bodyMedium, color = Palette.text)

    if (s.passRunning) {
        Spacer(Modifier.height(12.dp))
        LinearProgressIndicator(progress = { s.progress }, modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
            trackColor = MaterialTheme.colorScheme.surfaceContainerHighest)
    }
    if (s.passCount > 0 || keepGood) {
        Spacer(Modifier.height(14.dp))
        Tally(sum)
    }
    val err = s.errorMessage
    if (!err.isNullOrEmpty()) { Spacer(Modifier.height(10.dp)); ErrorLine(err) }

    Spacer(Modifier.height(14.dp))
    if (s.passRunning) {
        OutlinedButton(onClick = onStop, modifier = Modifier.fillMaxWidth().height(48.dp)) { Text("Stop pass") }
    } else {
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            val canSave = s.resultsReady && sum.measured > 0
            Button(onClick = onScan, enabled = s.trackingOK && !saving && name != null, modifier = Modifier.weight(1f).height(48.dp)) {
                Text(if (s.passCount == 0) "Scan from here" else "Scan another side")
            }
            if (canSave) FilledTonalButton(onClick = onSave, enabled = !saving, modifier = Modifier.weight(1f).height(48.dp)) {
                Text(if (saving) "Saving…" else "Save map")
            }
        }
        if (s.resultsReady && s.passCount > 0) {
            Spacer(Modifier.height(8.dp))
            OutlinedButton(onClick = step.start, enabled = !saving, modifier = Modifier.fillMaxWidth().height(44.dp)) {
                Text("Step through the LEDs")
            }
        }
        Spacer(Modifier.height(6.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("Colour scan (about 3× faster)", style = MaterialTheme.typography.bodyMedium)
                Text(if (s.colourCapable) "A red, a green and a blue LED at a time; misses are tried again on their own"
                     else "Needs the updated firmware on this prop's controllers", style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Switch(checked = settings.colour && s.colourCapable, enabled = s.colourCapable,
                onCheckedChange = { onSettings(settings.copy(colour = it, flash = if (it) false else settings.flash)) })
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("Flash each LED", style = MaterialTheme.typography.bodyMedium)
                Text("About five times slower, far fewer false readings", style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Switch(checked = settings.flash, onCheckedChange = { onSettings(settings.copy(flash = it, colour = if (it) false else settings.colour)) })
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("Save LED pictures", style = MaterialTheme.typography.bodyMedium)
                Text("Sends small pictures of the spots considered to your server on save, to train a better LED detector",
                    style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Switch(checked = settings.capturePictures, onCheckedChange = { onSettings(settings.copy(capturePictures = it)) })
        }
    }
}

/** Good / depth only / not seen: counts, and a bar in the markers' colours. */
@Composable
private fun Tally(sum: ScanSummary) {
    val notSeen = sum.interpolated + sum.missing
    val total = maxOf(sum.total, 1)
    Row(Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(4.dp)).background(MaterialTheme.colorScheme.surfaceContainerHighest)) {
        if (sum.triangulated > 0) Box(Modifier.weight(sum.triangulated.toFloat() / total).fillMaxHeight().background(Palette.good))
        if (sum.depth > 0) Box(Modifier.weight(sum.depth.toFloat() / total).fillMaxHeight().background(Palette.depth))
        val rest = (total - sum.triangulated - sum.depth).coerceAtLeast(0)
        if (rest > 0) Box(Modifier.weight(rest.toFloat() / total).fillMaxHeight())
    }
    Spacer(Modifier.height(8.dp))
    Row(verticalAlignment = Alignment.CenterVertically) {
        Legend(Palette.good, "${sum.triangulated} good")
        Spacer(Modifier.width(14.dp))
        Legend(Palette.depth, "${sum.depth} depth only")
        Spacer(Modifier.width(14.dp))
        Legend(Palette.estimated, "$notSeen not seen")
        Spacer(Modifier.weight(1f))
        Text("${sum.measured}/${sum.total}", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun Legend(color: Color, label: String) = Row(verticalAlignment = Alignment.CenterVertically) {
    Dot(color, 8.dp)
    Spacer(Modifier.width(6.dp))
    Text(label, style = MaterialTheme.typography.bodySmall, color = Palette.text)
}

@Composable
private fun SettingsPanel(s: ScanSettings, onChange: (ScanSettings) -> Unit) = Panel {
    Text("SCAN SETTINGS", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    Spacer(Modifier.height(4.dp))
    Setting("LED brightness", "${s.ledValue}", "How bright each LED is lit while it's being found",
        s.ledValue, 16, 255) { onChange(s.copy(ledValue = it)) }
    Setting("Detection threshold", "${s.threshold}", "Lower finds dimmer LEDs, higher ignores reflections",
        s.threshold, 15, 120) { onChange(s.copy(threshold = it)) }
    Setting("Settle time", "${s.settleMs} ms", "Raise it if LEDs are missed or mixed up",
        s.settleMs, 40, 400) { onChange(s.copy(settleMs = it)) }
    Setting("Neighbour distance", "${s.maxStepCm} cm", "Furthest apart two neighbouring LEDs can be",
        s.maxStepCm, 3, 50) { onChange(s.copy(maxStepCm = it)) }
}

@Composable
private fun Setting(label: String, value: String, hint: String, v: Int, min: Int, max: Int, set: (Int) -> Unit) {
    Spacer(Modifier.height(8.dp))
    Row(verticalAlignment = Alignment.Bottom) {
        Text(label, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
        Text(value, style = MaterialTheme.typography.labelLarge, color = Palette.accent, textAlign = TextAlign.End)
    }
    Text(hint, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    Slider(value = v.toFloat(), onValueChange = { set(it.roundToInt()) }, valueRange = min.toFloat()..max.toFloat(),
        modifier = Modifier.height(32.dp))
}

/** What the step panel's buttons do (ScanEngine.stepTo and friends). */
class StepActions(
    val start: () -> Unit = {},
    val by: (Int) -> Unit = {},
    val nextProblem: () -> Unit = {},
    val looksRight: () -> Unit = {},
    val done: () -> Unit = {},
    val lineUp: () -> Unit = {},
    val undo: () -> Unit = {},
)

/** One LED at a time: it's lit on the prop and its marker is white. Lines up the grey ones between greens. */
@Composable
private fun StepPanel(s: EngineState, a: StepActions) = Panel {
    val i = s.stepLED
    val (label, color) = when {
        s.stepPlaced -> "on a line" to Palette.placed
        s.stepQuality == Quality.TRIANGULATED -> "good" to Palette.good
        s.stepQuality == Quality.DEPTH -> "depth only" to Palette.depth
        s.stepQuality == Quality.INTERPOLATED -> "estimated" to Palette.estimated
        else -> "not located" to Palette.err
    }
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text("LED ${i + 1} of ${s.summary.total}", style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.width(10.dp))
        StatusPill(label, color)
        Spacer(Modifier.weight(1f))
        TextButton(onClick = a.done) { Text("Done") }
    }
    Spacer(Modifier.height(4.dp))
    Text("This LED is lit on the prop. Drag the white marker onto it (or tap where it is), then look from another " +
        "side and drag again to set how far away it is. Tap another marker to jump to that LED.",
        style = MaterialTheme.typography.bodyMedium, color = Palette.text)
    Spacer(Modifier.height(12.dp))
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedButton(onClick = { a.by(-1) }, modifier = Modifier.height(44.dp)) { Text("‹") }
        OutlinedButton(onClick = a.looksRight, modifier = Modifier.weight(1f).height(44.dp)) { Text("Looks right") }
        OutlinedButton(onClick = a.nextProblem, modifier = Modifier.weight(1f).height(44.dp)) { Text("Next problem") }
        OutlinedButton(onClick = { a.by(1) }, modifier = Modifier.height(44.dp)) { Text("›") }
    }
    Text("Placed by hand (dragged, tapped or Looks right) counts as good.", style = MaterialTheme.typography.bodySmall,
        color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 4.dp))
    Spacer(Modifier.height(10.dp))
    if (s.lineFrom >= 0) {
        val first = s.lineFrom + 2
        val last = s.lineTo
        Button(onClick = a.lineUp, modifier = Modifier.fillMaxWidth().height(48.dp)) {
            Text(if (first == last) "Put it between green LEDs ${s.lineFrom + 1} and ${s.lineTo + 1}"
                 else "Line up LEDs $first–$last between green ${s.lineFrom + 1} and ${s.lineTo + 1}")
        }
        Spacer(Modifier.height(4.dp))
        Text("Spaces them evenly on the straight line between the two green LEDs; their markers turn blue. They still count as " +
            "estimated, so a later scan tries to locate them properly.",
            style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    } else {
        Text(if (s.stepQuality == Quality.TRIANGULATED && !s.stepPlaced) "This LED is green: located from two sides."
             else "Lining up needs a green LED on each side of this one, on the same wire.",
            style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
    if (s.canUndoLine) TextButton(onClick = a.undo) { Text("Undo the last line-up") }
}
