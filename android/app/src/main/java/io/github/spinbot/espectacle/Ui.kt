package io.github.spinbot.espectacle

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// The look: the website's dark palette (server/web/public/style.css) on Material 3.

object Palette {
    val bg = Color(0xFF0B0F17)
    val panel = Color(0xFF111827)
    val panel2 = Color(0xFF1A2333)
    val line = Color(0xFF263045)
    val text = Color(0xFFE5E7EB)
    val muted = Color(0xFF94A3B8)
    val accent = Color(0xFF22C55E)
    val accentDim = Color(0xFF12331F)
    val warn = Color(0xFFF59E0B)
    val err = Color(0xFFF87171)

    // The scan markers (Renderers.kt): located from two sides, from one side plus depth, estimated.
    val good = Color(0xFF33D959)
    val depth = Color(0xFFFFCC1A)
    val estimated = Color(0xFF999999)
    val placed = Color(0xFF59BFFF)        // put on a line by hand (MARKER_PLACED)
}

private val colors = darkColorScheme(
    primary = Palette.accent, onPrimary = Color(0xFF04210F),
    primaryContainer = Palette.accentDim, onPrimaryContainer = Color(0xFFBBF7D0),
    secondary = Palette.muted, onSecondary = Palette.bg,
    secondaryContainer = Palette.panel2, onSecondaryContainer = Palette.text,
    tertiary = Palette.warn, onTertiary = Color(0xFF2A1800),
    background = Palette.bg, onBackground = Palette.text,
    surface = Palette.bg, onSurface = Palette.text,
    surfaceVariant = Palette.panel2, onSurfaceVariant = Palette.muted,
    surfaceContainerLowest = Color(0xFF080B11), surfaceContainerLow = Color(0xFF0F1520),
    surfaceContainer = Palette.panel, surfaceContainerHigh = Palette.panel2, surfaceContainerHighest = Color(0xFF222C3F),
    outline = Color(0xFF3B4A66), outlineVariant = Palette.line,
    error = Palette.err, onError = Color(0xFF2A0A0A),
)

private val base = Typography()
private val type = base.copy(
    headlineMedium = base.headlineMedium.copy(fontWeight = FontWeight.SemiBold),
    titleLarge = base.titleLarge.copy(fontWeight = FontWeight.SemiBold),
    titleMedium = base.titleMedium.copy(fontWeight = FontWeight.SemiBold),
    labelSmall = TextStyle(fontSize = 11.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 0.8.sp),
)

private val shapes = Shapes(
    small = RoundedCornerShape(10.dp), medium = RoundedCornerShape(16.dp), large = RoundedCornerShape(24.dp),
)

@Composable
fun EspectacleTheme(content: @Composable () -> Unit) =
    MaterialTheme(colorScheme = colors, typography = type, shapes = shapes, content = content)

/** A small coloured dot (status, legend). */
@Composable
fun Dot(color: Color, size: Dp = 10.dp, modifier: Modifier = Modifier) =
    Box(modifier.size(size).background(color, CircleShape))
