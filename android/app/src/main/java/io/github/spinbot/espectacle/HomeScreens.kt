package io.github.spinbot.espectacle

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp

// The app's two home screens: connecting to the server, and the list of props to scan.

/** Server address and password. `onCancel` (back to the props) when there's a server already. */
@Composable
fun ConnectScreen(
    initialUrl: String,
    initialPassword: String,
    busy: Boolean,
    error: String?,
    onConnect: (url: String, password: String) -> Unit,
    onCancel: (() -> Unit)? = null,
) {
    var url by rememberSaveable { mutableStateOf(initialUrl) }
    var password by rememberSaveable { mutableStateOf(initialPassword) }
    val connect = { if (!busy && url.isNotBlank()) onConnect(url.trim(), password) }
    Scaffold(containerColor = MaterialTheme.colorScheme.background) { pad ->
        Column(
            Modifier.fillMaxSize().padding(pad).imePadding().verticalScroll(rememberScrollState()).padding(horizontal = 24.dp),
        ) {
            Spacer(Modifier.height(48.dp))
            Image(painterResource(R.mipmap.ic_launcher), contentDescription = null,
                modifier = Modifier.size(72.dp).clip(RoundedCornerShape(18.dp)))
            Spacer(Modifier.height(20.dp))
            Text("ESPectacle", style = MaterialTheme.typography.headlineMedium)
            Text("Scanner", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.primary)
            Spacer(Modifier.height(12.dp))
            Text("Scans your props in 3D for the ESPectacle server. Add and wire props on the website first " +
                "(Props → Add → Prop to scan), then scan them here.",
                style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(28.dp))

            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("SERVER", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    OutlinedTextField(url, { url = it }, Modifier.fillMaxWidth(), singleLine = true,
                        label = { Text("Address") }, placeholder = { Text("192.168.1.10:8080") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Uri, imeAction = ImeAction.Next))
                    OutlinedTextField(password, { password = it }, Modifier.fillMaxWidth(), singleLine = true,
                        label = { Text("Password") }, supportingText = { Text("Leave empty if the server has none") },
                        visualTransformation = PasswordVisualTransformation(),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Go),
                        keyboardActions = KeyboardActions(onGo = { connect() }))
                    if (error != null) ErrorLine(error)
                    Button(onClick = connect, enabled = !busy && url.isNotBlank(), modifier = Modifier.fillMaxWidth().height(48.dp)) {
                        if (busy) {
                            CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp, color = MaterialTheme.colorScheme.onPrimary)
                            Spacer(Modifier.width(10.dp))
                            Text("Connecting…")
                        } else Text("Connect")
                    }
                    if (onCancel != null) TextButton(onClick = onCancel, modifier = Modifier.align(Alignment.CenterHorizontally)) { Text("Cancel") }
                }
            }
            Spacer(Modifier.height(16.dp))
            Text("The phone must be on the same network as the server and the controllers.",
                style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
fun ErrorLine(text: String) = Row(verticalAlignment = Alignment.Top) {
    Icon(Icons.Filled.Warning, contentDescription = null, tint = MaterialTheme.colorScheme.error, modifier = Modifier.size(18.dp).padding(top = 1.dp))
    Spacer(Modifier.width(8.dp))
    Text(text, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
}

/** How a prop stands, for its card. */
private data class PropStatus(val label: String, val detail: String, val color: Color, val fraction: Float?)

private fun statusOf(p: PropSummary) = when {
    p.leds == 0 -> PropStatus("Not wired", "Choose its LEDs on the website", Palette.warn, null)
    p.drawn -> PropStatus("Drawn shape", "Scanning replaces it with the real positions", Palette.muted, null)
    p.scanned && p.good >= p.leds -> PropStatus("Scanned", "Every LED has a good position", Palette.good, 1f)
    p.scanned -> PropStatus("${p.good} of ${p.leds} good", "Tap to scan the rest", Palette.depth, p.good.toFloat() / p.leds)
    else -> PropStatus("Not scanned", "Tap to scan", Palette.muted, null)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PropsScreen(
    server: String,
    props: List<PropSummary>,
    loading: Boolean,
    error: String?,
    onRefresh: () -> Unit,
    onChangeServer: () -> Unit,
    onPick: (PropSummary) -> Unit,
) {
    var menu by rememberSaveable { mutableStateOf(false) }
    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text("Props", style = MaterialTheme.typography.titleLarge)
                        Text(server, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                },
                actions = {
                    IconButton(onClick = onRefresh, enabled = !loading) { Icon(Icons.Filled.Refresh, contentDescription = "Refresh") }
                    Box {
                        IconButton(onClick = { menu = true }) { Icon(Icons.Filled.MoreVert, contentDescription = "More") }
                        DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                            DropdownMenuItem(text = { Text("Change server") }, onClick = { menu = false; onChangeServer() })
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.background),
            )
        },
    ) { pad ->
        Column(Modifier.fillMaxSize().padding(pad)) {
            if (loading) LinearProgressIndicator(Modifier.fillMaxWidth().height(2.dp)) else Spacer(Modifier.height(2.dp))
            when {
                props.isEmpty() && loading -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator() }
                props.isEmpty() -> EmptyProps(error)
                else -> LazyColumn(contentPadding = PaddingValues(16.dp, 8.dp, 16.dp, 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    if (error != null) item { ErrorLine(error) }
                    item {
                        Text("Tap a prop to scan it. Stand where it's normally seen from, with all of it in view.",
                            style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(bottom = 6.dp))
                    }
                    items(props, key = { it.id }) { PropCard(it) { onPick(it) } }
                }
            }
        }
    }
}

@Composable
private fun EmptyProps(error: String?) = Column(
    Modifier.fillMaxSize().padding(32.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally,
) {
    Text("No props yet", style = MaterialTheme.typography.titleMedium)
    Spacer(Modifier.height(8.dp))
    Text("Add one on the website (Props → Add → Prop to scan) and wire it to its LEDs, then refresh.",
        style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    if (error != null) { Spacer(Modifier.height(16.dp)); ErrorLine(error) }
}

@Composable
private fun PropCard(p: PropSummary, onClick: () -> Unit) {
    val s = statusOf(p)
    val wired = p.leds > 0
    Card(
        modifier = Modifier.fillMaxWidth().clip(MaterialTheme.shapes.medium).clickable(onClick = onClick),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
    ) {
        Row(Modifier.padding(start = 16.dp, top = 14.dp, bottom = 14.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(p.name, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f, fill = false))
                    if (wired) {
                        Spacer(Modifier.width(8.dp))
                        Text("${p.leds} LEDs", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                Spacer(Modifier.height(6.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    StatusPill(s.label, s.color)
                    Spacer(Modifier.width(8.dp))
                    Text(s.detail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                val f = s.fraction
                if (f != null && f < 1f) {
                    Spacer(Modifier.height(10.dp))
                    LinearProgressIndicator(progress = { f }, modifier = Modifier.fillMaxWidth().height(4.dp),
                        color = Palette.good, trackColor = MaterialTheme.colorScheme.surfaceContainerHighest)
                }
            }
            Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(start = 8.dp))
        }
    }
}

@Composable
fun StatusPill(label: String, color: Color) = Surface(
    color = color.copy(alpha = 0.14f), shape = RoundedCornerShape(50), border = BorderStroke(1.dp, color.copy(alpha = 0.35f)),
) {
    Row(Modifier.padding(horizontal = 8.dp, vertical = 3.dp), verticalAlignment = Alignment.CenterVertically) {
        Dot(color, 7.dp)
        Spacer(Modifier.width(6.dp))
        Text(label, style = MaterialTheme.typography.labelMedium, color = color)
    }
}

/** Whether tapping a prop asks first (PropActions); otherwise it goes straight to scanning. */
fun asksFirst(p: PropSummary) = p.leds == 0 || p.scanned || p.drawn

/** What tapping a prop offers, for the props where asksFirst. Null `prop` = nothing open. */
@Composable
fun PropActions(prop: PropSummary?, onDismiss: () -> Unit, onScan: (prop: PropSummary, keepGood: Boolean) -> Unit) {
    val p = prop ?: return
    val go = { keep: Boolean -> onDismiss(); onScan(p, keep) }
    when {
        p.leds == 0 -> AlertDialog(onDismissRequest = onDismiss, title = { Text(p.name) },
            text = { Text("Wire it to its LEDs on the website first (Props → Wiring), then refresh.") },
            confirmButton = { TextButton(onClick = onDismiss) { Text("OK") } })
        p.scanned && p.good >= 4 && p.good < p.leds -> AlertDialog(onDismissRequest = onDismiss, title = { Text(p.name) },
            text = { Text("${p.good} of ${p.leds} LEDs have a good position. Scan only the rest, or everything again?") },
            confirmButton = { TextButton(onClick = { go(true) }) { Text("Scan the rest") } },
            dismissButton = {
                Row {
                    TextButton(onClick = onDismiss) { Text("Cancel") }
                    TextButton(onClick = { go(false) }) { Text("Everything") }
                }
            })
        p.scanned -> AlertDialog(onDismissRequest = onDismiss, title = { Text(p.name) },
            text = { Text("Scan it again from scratch? The new scan replaces the saved one when you save it.") },
            confirmButton = { TextButton(onClick = { go(false) }) { Text("Scan again") } },
            dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } })
        p.drawn -> AlertDialog(onDismissRequest = onDismiss, title = { Text(p.name) },
            text = { Text("Scanning replaces the drawn shape with the real positions of its LEDs.") },
            confirmButton = { TextButton(onClick = { go(false) }) { Text("Scan") } },
            dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } })
        else -> {}
    }
}
