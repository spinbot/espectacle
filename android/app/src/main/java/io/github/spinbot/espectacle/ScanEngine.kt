package io.github.spinbot.espectacle

import android.media.Image
import com.google.ar.core.Camera
import com.google.ar.core.Frame
import com.google.ar.core.TrackingFailureReason
import com.google.ar.core.TrackingState
import com.google.ar.core.exceptions.NotYetAvailableException
import java.nio.ByteOrder
import java.util.concurrent.ConcurrentLinkedQueue
import java.util.concurrent.Executors
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.max

/** One LED to be located: its index within the prop and how to light it. */
class ScanTarget(val global: Int, val host: String, val string: Int, val index: Int)

data class ScanSettings(
    var ledValue: Int = 96,          // brightness of the LED being located (1..255)
    var settleMs: Int = 80,          // wait after the controller confirms, before trusting a frame
    var threshold: Int = 45,         // minimum brightness jump (0..255) to count as "seen"
    var maxStepCm: Int = 10,         // neighbouring LEDs further apart than this are treated as bad
    var flash: Boolean = false,      // blink each LED three times and only accept sightings that repeat
    var colour: Boolean = false,     // light a red, a green and a blue LED at once (about 3x faster); the ones
                                     // not seen are tried again on their own at the end of the pass
    var capturePictures: Boolean = false, // keep pictures of the spots considered, sent to the server on save
)

data class ScanSummary(val total: Int = 0, val triangulated: Int = 0, val depth: Int = 0, val interpolated: Int = 0, val missing: Int = 0) {
    val measured get() = triangulated + depth
}

/** What the screen shows. Delivered on the main thread. */
data class EngineState(
    val passRunning: Boolean = false,
    val progress: Float = 0f,
    val passCount: Int = 0,
    val seenThisPass: Int = 0,
    val summary: ScanSummary = ScanSummary(),
    val trackingOK: Boolean = false,
    val trackingMessage: String = "Starting camera…",
    val errorMessage: String? = null,
    val resultsReady: Boolean = false,
    // Stepping through the LEDs one at a time (the chosen one is lit on the prop); -1: not stepping.
    val stepLED: Int = -1,
    val stepQuality: Int = Quality.UNKNOWN,
    val stepPlaced: Boolean = false,      // put on a line by hand (lineUp)
    // The green LEDs either side of it (-1: none), for "line up between them"; and whether that can be undone.
    val lineFrom: Int = -1,
    val lineTo: Int = -1,
    val canUndoLine: Boolean = false,
    val colourCapable: Boolean = false,   // every controller on the prop can do colour scans
)

/** A marker drawn over the camera view where an LED was located (world space). */
class Marker(val p: Vec3, val quality: Int, val led: Int)

/** A colour step's LEDs: red, green, blue. */
private val STEP_COLOURS = intArrayOf(0xFF0000, 0x00FF00, 0x0000FF)

/** A full colour at the scan brightness (each channel scaled to value / 255). */
private fun scaled(c: Int, value: Int): Int {
    val r = (c shr 16 and 0xFF) * value / 255; val g = (c shr 8 and 0xFF) * value / 255; val b = (c and 0xFF) * value / 255
    return (r shl 16) or (g shl 8) or b
}

/** Marker colours beyond the qualities: put on a line by hand, and the LED being stepped to. */
const val MARKER_PLACED = 10
const val MARKER_SELECTED = 11

/**
 * Locates LEDs in 3D, as ScanEngine.swift does on iPhone.
 *
 * ARCore tracks the phone's position while the controllers light one LED at a time. Each LED shows up as a
 * bright spot in the difference between two consecutive camera frames; that spot becomes a ray in world
 * space, and (where ARCore depth is available) a depth along it. Passes from several sides are combined by
 * [Solver]. Everything here runs on the GL thread, which calls [onFrame] for every camera frame; network
 * replies and button presses are queued with [post] and handled at the start of the next frame.
 */
class ScanEngine(
    private val hasDepth: Boolean,
    private val toUi: (Runnable) -> Unit,          // runs on the main thread (Activity.runOnUiThread)
    private val onState: (EngineState) -> Unit,
) {
    private val net = Executors.newSingleThreadExecutor()       // controller requests, in order
    private val queue = ConcurrentLinkedQueue<() -> Unit>()
    private var state = EngineState()

    /** Markers for the renderer (GL thread). Replaced, never changed, so the renderer can keep a reference. */
    var markers: List<Marker> = emptyList(); private set
    var markersVersion = 0; private set

    private sealed class Step {
        object Idle : Step()
        object WaitingAck : Step()
        class Settling(val untilNs: Long) : Step()
        class WaitingFrame(val afterTs: Long) : Step()   // the next frame exposed after the settle time
    }
    private var step: Step = Step.Idle

    var settings = ScanSettings(); private set
    private var targets: List<ScanTarget> = emptyList()
    private var strings: List<IntRange> = emptyList()
    private var hosts: List<String> = emptyList()       // controllers with LEDs on this prop
    private var otherHosts: List<String> = emptyList()  // the rest: kept dark while scanning
    private var previous: List<MappedLED> = emptyList() // the saved map when topping it up (else empty)
    private val keep = HashSet<Int>()                   // saved LEDs whose positions are kept as they are
    private val skip = HashSet<Int>()                   // kept LEDs that aren't lit at all (the rest are anchors)
    private var alignment: Solver.Alignment? = null
    private var order: MutableList<List<Int>> = mutableListOf()   // each step: the LEDs lit together (empty: dark)
    private var cursor = 0
    private var current: List<ScanTarget> = emptyList()  // LEDs lit right now (one, or red/green/blue); empty: dark
    private var litHosts: Set<String> = emptySet()
    private var colourSteps = 0                          // colour pass: steps before the single retries
    private var retried = false
    private val passSeen = HashSet<Int>()                // LEDs seen in this pass
    private val finder = SpotFinder()
    /** Picks the real LED among a frame's bright spots, learning from each pass (weights kept by the activity). */
    val spotModel = SpotModel()
    private var prior: Spot? = null                      // where the last LED was seen, for the next one
    private var priorLED = -1
    private var priorPass = -1
    private var observations: MutableList<MutableList<Observation>> = mutableListOf()
    private var solved: List<SolvedLED?> = emptyList()
    private var pass = 0
    private var seen = 0
    private var viewer: Vec3? = null
    private var cancelled = false
    private var pendingLED = -1                          // flash mode: sightings of one LED awaiting agreement
    private val pending = mutableListOf<Observation>()
    private var lastTs = 0L
    private var lastTracking = ""
    private var placed = HashMap<Int, Vec3>()          // LEDs put on the line between green neighbours (world space)
    private val manual = HashMap<Int, Vec3>()           // positions set by dragging the marker (world space): good
    /** Where the white marker is while stepping (world space; dragged with [dragTo]). GL thread. */
    var markerAt: Vec3? = null; private set
    private var baseMarks: List<Marker> = emptyList()   // every marker except the white one
    private var camPos: Vec3? = null                    // the camera, from the latest frame
    private var camFwd: Vec3? = null
    private val placedUndo = ArrayList<HashMap<Int, Vec3>>()
    private var stepLED = -1                            // the LED being stepped to (lit on the prop); -1: none
    private var stepHost: String? = null

    /** Runs `block` on the GL thread at the start of the next frame. */
    fun post(block: () -> Unit) { queue.add(block) }

    private fun publish(change: EngineState.() -> EngineState) {
        state = state.change()
        val s = state
        toUi(Runnable { onState(s) })
    }

    // ---- session ----

    /**
     * `allHosts` is every controller in the yard, so LEDs on other props can be switched off. To top up a saved
     * map pass it as `saved` with `keepGood`: good LEDs are not scanned again, except for a few spread-out
     * "anchors" located again so the new measurements can be lined up with the saved ones.
     */
    fun startSession(job: ScanJob, keepGood: Boolean) = post {
        val saved = job.previous
        val keepSet = if (keepGood && saved != null && saved.size == job.targets.size)
            saved.indices.filter { saved[it].isGood }.toSet() else emptySet()
        val topUp = keepSet.size >= 4
        val sortedKeep = if (topUp) keepSet.sorted() else emptyList()
        val wanted = minOf(24, sortedKeep.size)
        val anchors = (0 until wanted).map { sortedKeep[it * sortedKeep.size / wanted] }.toSet()
        targets = job.targets
        strings = job.strings
        hosts = job.targets.map { it.host }.distinct()
        otherHosts = job.allHosts.filter { it !in hosts }
        previous = if (topUp) saved!! else emptyList()
        keep.clear(); if (topUp) keep.addAll(keepSet)
        skip.clear(); skip.addAll(keep - anchors)
        alignment = null
        observations = MutableList(targets.size) { mutableListOf() }
        solved = emptyList()
        spotModel.clear(); prior = null; priorLED = -1
        placed = HashMap(); placedUndo.clear(); manual.clear(); stepLED = -1; markerAt = null
        pass = 0; viewer = null; step = Step.Idle; cancelled = false
        markers = emptyList(); baseMarks = emptyList(); markersVersion++
        publish { copy(passRunning = false, passCount = 0, resultsReady = false, errorMessage = null,
            summary = ScanSummary(total = targets.size, triangulated = keep.size, missing = targets.size - keep.size)) }
        val every = hosts + otherHosts
        val mine = hosts
        net.execute {
            for (h in every) try { Controller(h).setScan(true) } catch (e: Exception) { }
            val colourOk = mine.isNotEmpty() && mine.all { Controller(it).canScanColours() }
            post { publish { copy(colourCapable = colourOk) } }
        }
    }

    /** Hands the LEDs back to their own effects. Safe to call from any thread. */
    fun stopSession() {
        cancelled = true
        val every = hosts + otherHosts
        net.execute { for (h in every) try { Controller(h).setScan(false) } catch (e: Exception) { } }
        net.shutdown()
    }

    // ---- passes ----

    fun updateSettings(s: ScanSettings) = post { settings = s.copy(); spotModel.capturePictures = s.capturePictures }

    /** Lights every LED once and records where the camera sees it from the current viewpoint. */
    fun startPass() = post {
        if (stepLED >= 0) endStepNow()
        if (state.passRunning || step != Step.Idle) return@post
        cancelled = false
        seen = 0
        finder.reset()
        // Only LEDs that still need locating: not kept from the saved map, not already seen from two sides.
        val todo = targets.indices.filter { i -> i !in skip && !(i < solved.size && solved[i]?.quality == Quality.TRIANGULATED) }
        if (todo.isEmpty()) {
            publish { copy(errorMessage = "Every LED is already located from two sides.") }
            return@post
        }
        publish { copy(passRunning = true, progress = 0f, seenThisPass = 0, errorMessage = null) }
        colourSteps = 0; retried = false; passSeen.clear()
        order = when {
            // flash: dark, lit, dark, lit, dark, lit for each LED
            settings.flash -> todo.flatMap { listOf(emptyList(), listOf(it), emptyList(), listOf(it), emptyList(), listOf(it)) }.toMutableList()
            // colour: three LEDs per step, far apart along the wire (red, green, blue from each third)
            settings.colour && state.colourCapable && todo.size >= 3 -> {
                val n = (todo.size + 2) / 3
                (0 until n).map { k -> listOf(k, k + n, k + 2 * n).filter { it < todo.size }.map { todo[it] } }
                    .toMutableList().also { colourSteps = it.size }
            }
            else -> todo.map { listOf(it) }.toMutableList()      // along the wire in order
        }
        pending.clear(); pendingLED = -1
        cursor = -1
        current = emptyList()
        allOff { ok -> if (ok) settle() else endPass("Could not reach this prop's controller. Check it is powered and on WiFi.") }
    }

    fun cancelPass() = post { cancelled = true }

    private fun allOff(done: (Boolean) -> Unit) {
        step = Step.WaitingAck
        litHosts = emptySet()
        val mine = hosts; val others = otherHosts
        net.execute {
            var ok = true
            for (h in mine) try { Controller(h).solo(0, -1, 1) } catch (e: Exception) { ok = false }
            for (h in others) try { Controller(h).solo(0, -1, 1) } catch (e: Exception) { }   // best effort
            post { done(ok) }
        }
    }

    private fun settle() { step = Step.Settling(System.nanoTime() + settings.settleMs * 1_000_000L) }

    private fun advance() {
        cursor++
        if (cursor % 5 == 0 || cursor >= order.size) {
            val p = cursor.toFloat() / max(1, order.size); val s = seen
            publish { copy(progress = minOf(1f, p), seenThisPass = s) }
        }
        if (cursor >= order.size && colourSteps > 0 && !retried) {
            // Colour pass: LEDs its colour steps didn't see get another go on their own, in white.
            retried = true
            order.addAll(order.take(colourSteps).flatten().filter { it !in passSeen }.map { listOf(it) })
        }
        if (cursor >= order.size) { endPass(null); return }
        val ks = order[cursor]
        val k = ks.firstOrNull()
        if (k != null && k != pendingLED) flushPending()
        light(ks.map { targets[it] }, 1)
    }

    /** Flash mode: an LED only counts if at least two of its blinks were seen in the same direction. */
    private fun flushPending() {
        try {
            if (pendingLED < 0 || pending.size < 2) return
            val limit = cos(0.6 * Math.PI / 180).toFloat()
            var bestGroup = emptyList<Observation>()
            for (a in pending) {
                val group = pending.filter { (it.dir dot a.dir) >= limit }
                if (group.size > bestGroup.size) bestGroup = group
            }
            if (bestGroup.size < 2) return
            val n = bestGroup.size.toFloat()
            val o = bestGroup[0].copy(
                origin = bestGroup.fold(Vec3.ZERO) { s, x -> s + x.origin } / n,
                dir = bestGroup.fold(Vec3.ZERO) { s, x -> s + x.dir }.normalized(),
                depth = bestGroup.firstNotNullOfOrNull { it.depth },
            )
            observations[pendingLED].add(o)
            seen++
        } finally {
            pending.clear()
        }
    }

    /** Lights one LED (white), a colour step's LEDs (red, green, blue), or none (the dark reference frame). */
    private fun light(group: List<ScanTarget>, attempt: Int) {
        step = Step.WaitingAck
        val previousHosts = litHosts
        val value = settings.ledValue
        val every = hosts
        net.execute {
            val ok = try {
                if (group.isEmpty()) {
                    for (h in (previousHosts.ifEmpty { every.toSet() })) Controller(h).solo(0, -1, 1)
                } else {
                    val groupHosts = group.map { it.host }.toSet()
                    for (h in previousHosts - groupHosts) Controller(h).solo(0, -1, 1)
                    if (group.size == 1) {
                        val t = group[0]
                        Controller(t.host).solo(t.string, t.index, value)
                    } else {
                        // Each controller lights its share in its colours (and turns its last ones off).
                        for (h in groupHosts) {
                            val mine = group.withIndex().filter { it.value.host == h }
                                .map { Triple(it.value.string, it.value.index, scaled(STEP_COLOURS[it.index], value)) }
                            Controller(h).soloColours(mine)
                        }
                    }
                }
                true
            } catch (e: Exception) { false }
            post {
                when {
                    cancelled -> endPass(null)
                    ok -> { current = group; litHosts = group.map { it.host }.toSet(); settle() }
                    attempt < 3 -> light(group, attempt + 1)
                    else -> endPass("Lost contact with a controller during the scan.")
                }
            }
        }
    }

    private fun endPass(error: String?) {
        if (step == Step.Idle) return
        step = Step.Idle
        current = emptyList()
        flushPending()
        pendingLED = -1
        if (seen > 0) pass++
        val mine = hosts
        net.execute { for (h in mine) try { Controller(h).solo(0, -1, 1) } catch (e: Exception) { } }
        publishResults(error)
        spotModel.learn(solved)          // the next pass picks spots with what this one taught
    }

    /** The scan's labelled spot candidates as JSON for the server (null: none). GL thread, as [post]. */
    fun spotSamples(): String? = spotModel.export(solved, "android")

    /** Re-solves everything seen so far and updates the summary and the markers. */
    private fun publishResults(err: String?) {
        var error = err
        val result = Solver.solveAll(observations, strings, settings.maxStepCm / 100f, manual)
        // LEDs put on a line by hand keep that place, unless they've since been seen from two sides.
        solved = result.leds.mapIndexed { i, s ->
            val p = placed[i]
            if (p != null && s?.quality != Quality.TRIANGULATED) SolvedLED(p, Quality.INTERPOLATED) else s
        }
        if (result.limitIgnored && error == null) {
            error = "Most LEDs measured further apart than the ${settings.maxStepCm} cm neighbour limit, so it was ignored. Raise the limit in the scan settings if your LEDs are spaced wider."
        } else if (result.limitUsed > settings.maxStepCm / 100f + 0.005f && error == null) {
            error = "Your LEDs are further apart than the ${settings.maxStepCm.toInt()} cm neighbour limit, so ${Math.round(result.limitUsed * 100)} cm (from how far apart they measured) was used instead. Set the limit a little above your LEDs' spacing."
        }
        if (keep.isNotEmpty()) {
            // Line this session up with the saved map using kept LEDs that were located again.
            val pairs = keep.sorted().mapNotNull { i ->
                val s = solved[i]
                if (s != null && s.quality != Quality.INTERPOLATED) s.p to previous[i].p else null
            }
            alignment = Solver.align(pairs)
        }
        var tri = 0; var dep = 0; var interp = 0; var missing = 0
        val marks = ArrayList<Marker>()
        for (i in solved.indices) {
            if (i in keep) {
                tri++
                alignment?.let { marks.add(Marker(it.toWorld(previous[i].p), Quality.TRIANGULATED, i)) }
                continue
            }
            val s = solved[i]
            when (s?.quality) {
                Quality.TRIANGULATED -> tri++
                Quality.DEPTH -> dep++
                Quality.INTERPOLATED -> interp++
                else -> missing++
            }
            if (s != null) marks.add(Marker(s.p, if (i in placed && s.quality == Quality.INTERPOLATED) MARKER_PLACED else s.quality, i))
        }
        if (stepLED >= 0) marks.removeAll { it.led == stepLED }      // drawn white at the cursor instead
        baseMarks = marks
        showCursor()
        val passes = pass; val s = seen
        publish { copy(passRunning = false, passCount = passes, seenThisPass = s, progress = 0f, errorMessage = error,
            resultsReady = true, summary = ScanSummary(targets.size, tri, dep, interp, missing)) }
        publishStep()
    }

    // ---- stepping through the LEDs, and lining them up ----

    private fun isGood(i: Int) = i in keep || solved.getOrNull(i)?.quality == Quality.TRIANGULATED

    /** Where an LED is in this session's world space (kept LEDs: their saved place), or null. */
    private fun worldOf(i: Int): Vec3? =
        if (i in keep) alignment?.toWorld(previous[i].p) else solved.getOrNull(i)?.p

    /** The nearest green LEDs before and after `i` on its wire (both, or null). */
    private fun greenSpan(i: Int): Pair<Int, Int>? {
        val range = strings.firstOrNull { i in it } ?: return null
        if (isGood(i)) return null
        var a = i - 1
        while (a in range && !isGood(a)) a--
        var b = i + 1
        while (b in range && !isGood(b)) b++
        if (a !in range || b !in range || worldOf(a) == null || worldOf(b) == null) return null
        return a to b
    }

    /** The markers, with the white one at the cursor while stepping. */
    private fun showCursor() {
        val c = markerAt
        markers = if (stepLED >= 0 && c != null) baseMarks + Marker(c, MARKER_SELECTED, stepLED) else baseMarks
        markersVersion++
    }

    /** Moves the white marker (GL thread: called from the view's touch handling via queueEvent). */
    fun dragTo(p: Vec3) {
        if (stepLED < 0 || step != Step.Idle) return
        markerAt = p
        showCursor()
    }

    /**
     * Takes the white marker's place as this LED's position and counts it as good (green), as on iPhone.
     * Dragging it from two sides sets the depth too.
     */
    fun commitCursor() = post {
        val i = stepLED
        val c = markerAt
        if (i < 0 || c == null || step != Step.Idle) return@post
        manual[i] = c
        placed.remove(i)
        keep.remove(i)
        skip.remove(i)
        publishResults(null)
    }

    private fun publishStep() {
        val i = stepLED
        val span = if (i >= 0) greenSpan(i) else null
        val q = if (i in keep) Quality.TRIANGULATED else solved.getOrNull(i)?.quality ?: Quality.UNKNOWN
        val isPlaced = i in placed && q == Quality.INTERPOLATED
        val undo = placedUndo.isNotEmpty()
        publish { copy(stepLED = i, stepQuality = q, stepPlaced = isPlaced, lineFrom = span?.first ?: -1, lineTo = span?.second ?: -1, canUndoLine = undo) }
    }

    /** Steps to one LED: it lights up on the prop (the rest of its controller dark) and its marker turns white. */
    fun stepTo(led: Int) = post {
        if (step != Step.Idle || targets.isEmpty()) return@post
        stepLED = led.coerceIn(0, targets.size - 1)
        // The white marker starts where the LED is thought to be, else 1.5 m in front of the camera.
        val cp = camPos; val cf = camFwd
        markerAt = worldOf(stepLED) ?: if (cp != null && cf != null) cp + cf * 1.5f else null
        val t = targets[stepLED]
        val before = stepHost
        stepHost = t.host
        val value = settings.ledValue
        net.execute {
            try {
                if (before != null && before != t.host) Controller(before).solo(0, -1, 1)
                Controller(t.host).solo(t.string, t.index, value)
            } catch (e: Exception) { }
        }
        publishResults(null)
    }

    /** Starts stepping, at the first LED that isn't green. */
    fun startStep() = post {
        if (targets.isEmpty()) return@post
        val first = targets.indices.firstOrNull { !isGood(it) } ?: 0
        stepTo(first)
    }

    fun stepBy(delta: Int) = post { if (stepLED >= 0) stepTo(stepLED + delta) }

    /** The next LED after the current one that isn't green. */
    fun nextProblem() = post {
        if (stepLED < 0) return@post
        val n = targets.size
        val next = (1..n).map { (stepLED + it) % n }.firstOrNull { !isGood(it) }
        if (next != null) stepTo(next)
    }

    fun endStep() = post { endStepNow() }

    private fun endStepNow() {
        if (stepLED < 0) return
        stepLED = -1
        val h = stepHost; stepHost = null
        if (h != null) net.execute { try { Controller(h).solo(0, -1, 1) } catch (e: Exception) { } }
        if (step == Step.Idle) publishResults(null)             // the marker back to its own colour
        else { showCursor(); publish { copy(stepLED = -1, lineFrom = -1, lineTo = -1) } }
    }

    /**
     * Puts every LED between the green ones either side of the current LED on the straight line joining
     * those two, evenly spaced. They count as estimated (grey), not seen, so a later scan still tries to
     * locate them; being seen from two sides replaces the estimate.
     */
    fun lineUp() = post {
        val span = if (stepLED >= 0) greenSpan(stepLED) else null
        if (span == null || step != Step.Idle) return@post
        val (a, b) = span
        val pa = worldOf(a) ?: return@post
        val pb = worldOf(b) ?: return@post
        placedUndo.add(HashMap(placed))
        if (placedUndo.size > 30) placedUndo.removeAt(0)
        for (j in a + 1 until b) placed[j] = pa + (pb - pa) * ((j - a).toFloat() / (b - a))
        publishResults(null)
    }

    fun undoLine() = post {
        if (placedUndo.isEmpty() || step != Step.Idle) return@post
        placed = placedUndo.removeAt(placedUndo.size - 1)
        publishResults(null)
    }

    /** Tapping a green or yellow marker forgets that LED's position, so it is located again. */
    fun discard(led: Int) = post {
        if (step != Step.Idle || led !in observations.indices) return@post
        observations[led].clear()
        placed.remove(led)
        manual.remove(led)
        keep.remove(led)
        skip.remove(led)
        publishResults(null)
    }

    // ---- the result ----

    sealed class MapResult {
        class Ok(val map: PropMap) : MapResult()
        class Failed(val why: String) : MapResult()
    }

    /** The finished map in the prop's own space. Call on the GL thread (via [post]). */
    fun buildMap(): MapResult {
        if (keep.isEmpty()) {
            // Fresh scan: the prop's space is defined by this session.
            val ps = Solver.propSpace(solved, viewer) ?: return MapResult.Failed("No LEDs were located.")
            val leds = ps.points.map { s -> MappedLED(s?.p?.x ?: 0f, s?.p?.y ?: (ps.height / 2), s?.p?.z ?: 0f, s?.quality ?: Quality.UNKNOWN) }
            return MapResult.Ok(PropMap(ps.height, ps.radius, leds))
        }
        // Top-up: keep the saved positions and bring the new ones into the same space.
        val al = alignment ?: return MapResult.Failed("Couldn't line this scan up with the saved positions. At least 4 of the LEDs that were already good need to be found again – scan from a side where some are visible, or scan everything again.")
        val merged: MutableList<SolvedLED?> = targets.indices.map { i ->
            val old = previous[i]
            val s = solved.getOrNull(i)
            when {
                i in keep -> SolvedLED(old.p, Quality.TRIANGULATED)
                s != null && s.quality != Quality.INTERPOLATED -> SolvedLED(al.toLocal(s.p), s.quality)
                i in placed -> SolvedLED(al.toLocal(placed[i]!!), Quality.INTERPOLATED)   // put on a line by hand
                old.quality == Quality.DEPTH -> SolvedLED(old.p, Quality.DEPTH)   // not found again: the old depth fix beats a guess
                else -> null
            }
        }.toMutableList()
        // A newly located LED must be within reach of the kept LEDs either side of it on the wire.
        val maxStep = settings.maxStepCm / 100f
        for (range in strings) {
            for (i in range) {
                if (i in keep || i in placed || i in manual) continue
                val s = merged[i] ?: continue
                for (dir in intArrayOf(-1, 1)) {
                    var k = i + dir
                    while (k in range && k !in keep) k += dir
                    val anchor = if (k in range) merged[k] else null
                    if (anchor != null && s.p.distance(anchor.p) > maxStep * abs(k - i)) { merged[i] = null; break }
                }
            }
        }
        Solver.fillGaps(merged, strings)
        var height = 0.1f; var radius = 0.05f
        for (s in merged) if (s != null) {
            height = max(height, s.p.y)
            radius = max(radius, kotlin.math.sqrt(s.p.x * s.p.x + s.p.z * s.p.z))
        }
        val leds = merged.map { s -> MappedLED(s?.p?.x ?: 0f, max(0f, s?.p?.y ?: (height / 2)), s?.p?.z ?: 0f, s?.quality ?: Quality.UNKNOWN) }
        return MapResult.Ok(PropMap(height, radius, leds))
    }

    // ---- camera frames (GL thread) ----

    fun onFrame(frame: Frame) {
        while (true) { val job = queue.poll() ?: break; job() }

        val camera = frame.camera
        val tracking = camera.trackingState == TrackingState.TRACKING
        if (tracking) {
            val pose = camera.pose
            val z = pose.zAxis                                   // the camera looks along -Z
            camPos = Vec3(pose.tx(), pose.ty(), pose.tz())
            camFwd = Vec3(-z[0], -z[1], -z[2])
        }
        val text = if (tracking) "" else when (camera.trackingFailureReason) {
            TrackingFailureReason.EXCESSIVE_MOTION -> "Hold the phone steadier"
            TrackingFailureReason.INSUFFICIENT_LIGHT -> "Too dark – turn on a light"
            TrackingFailureReason.INSUFFICIENT_FEATURES -> "Point at something with more detail"
            TrackingFailureReason.CAMERA_UNAVAILABLE -> "Camera not available"
            else -> "Move the phone slowly to start tracking"
        }
        if (text != lastTracking || tracking != state.trackingOK) {
            lastTracking = text
            publish { copy(trackingOK = tracking, trackingMessage = text) }
        }

        val ts = frame.timestamp
        if (ts == 0L || ts == lastTs) return       // no new camera image
        lastTs = ts
        val st = step
        if (st is Step.Settling) {
            if (cancelled) { endPass(null); return }
            if (System.nanoTime() >= st.untilNs) step = Step.WaitingFrame(ts)   // this frame may have started too early
            return
        }
        if (st !is Step.WaitingFrame) return
        if (cancelled) { endPass(null); return }
        if (ts <= st.afterTs || !tracking) return
        capture(frame, camera)
        advance()
    }

    /** Compares this frame with the previous captured one and records a new bright spot as a sighting of `current`. */
    private fun capture(frame: Frame, camera: Camera) {
        val image: Image = try { frame.acquireCameraImage() } catch (e: NotYetAvailableException) { return }
        val spots: List<Spot?>
        val w: Int; val h: Int
        try {
            w = image.width; h = image.height
            val yPlane = image.planes[0]
            // Colour passes keep the colours of every frame (each is the next one's reference).
            val chroma = if (colourSteps > 0 && image.planes.size >= 3)
                Chroma(image.planes[1].buffer, image.planes[2].buffer, image.planes[1].rowStride, image.planes[1].pixelStride) else null
            val one = current.singleOrNull()
            val near = if (one != null && priorPass == pass && one.global - priorLED in 1..2) prior else null
            spots = finder.analyse(yPlane.buffer, yPlane.rowStride, yPlane.pixelStride, w, h, settings.threshold,
                chroma, if (current.size > 1) current.size else 0, spotModel, near)
        } finally {
            image.close()
        }
        val pose = camera.pose
        val origin = Vec3(pose.tx(), pose.ty(), pose.tz())
        if (current.isEmpty()) {
            if (viewer == null) viewer = origin      // where the user stood for the first pass
            return
        }
        val one = current.singleOrNull()
        val cands = finder.candidates
        if (one != null && cands.isNotEmpty()) {
            spotModel.add(one.global, origin, cands.map { ray(camera, it.u, it.v, w, h).first }, cands)
            if (finder.chosen >= 0) { prior = spots.firstOrNull(); priorLED = one.global; priorPass = pass }
        }
        for ((k, target) in current.withIndex()) {
            val spot = spots.getOrNull(k) ?: continue
            record(frame, camera, target, spot, w, h, origin)
        }
    }

    /**
     * Pixel (of the w x h CPU image) -> ray direction in world space, and the point on the camera's z = -1 plane.
     * The camera pose is OpenGL style (+X right, +Y up, -Z forward, relative to the image as read out), and
     * the intrinsics are for this CPU image; image Y runs downwards.
     */
    private fun ray(camera: Camera, px: Float, py: Float, w: Int, h: Int): Triple<Vec3, Float, Float> {
        val k = camera.imageIntrinsics
        val dims = k.imageDimensions
        val sx = if (dims[0] > 0) dims[0].toFloat() / w else 1f
        val sy = if (dims[1] > 0) dims[1].toFloat() / h else 1f
        val u = px * sx; val v = py * sy
        val f = k.focalLength; val c = k.principalPoint
        val lx = (u - c[0]) / f[0]; val ly = -(v - c[1]) / f[1]
        return Triple(Vec3.of(camera.pose.rotateVector(floatArrayOf(lx, ly, -1f))).normalized(), lx, ly)
    }

    /** A sighting of `target` at `spot` (pixels of the w x h CPU image): its ray (and depth point) in world space. */
    private fun record(frame: Frame, camera: Camera, target: ScanTarget, spot: Spot, w: Int, h: Int, origin: Vec3) {
        val (dir, lx, ly) = ray(camera, spot.u, spot.v, w, h)
        val hit = depthPoint(frame, camera, spot.u / w, spot.v / h, lx, ly)
        val sighting = Observation(origin, dir, hit, spot.strength.toFloat(), pass)
        if (settings.flash) {
            pendingLED = target.global
            pending.add(sighting)
        } else {
            observations[target.global].add(sighting)
            passSeen.add(target.global)
            seen++
        }
    }

    /** ARCore depth at an image position (0..1 of the width and height), as a world-space point. */
    private fun depthPoint(frame: Frame, camera: Camera, fx: Float, fy: Float, lx: Float, ly: Float): Vec3? {
        if (!hasDepth) return null
        val img: Image = try { frame.acquireDepthImage16Bits() } catch (e: Exception) { return null }
        try {
            val dw = img.width; val dh = img.height
            val plane = img.planes[0]
            val buf = plane.buffer.order(ByteOrder.LITTLE_ENDIAN)
            val dx = (fx * dw).toInt(); val dy = (fy * dh).toInt()
            if (dx !in 0 until dw || dy !in 0 until dh) return null
            val vals = ArrayList<Float>()
            for (yy in maxOf(0, dy - 2)..minOf(dh - 1, dy + 2)) {
                for (xx in maxOf(0, dx - 2)..minOf(dw - 1, dx + 2)) {
                    val mm = buf.getShort(yy * plane.rowStride + xx * plane.pixelStride).toInt() and 0xFFFF
                    val d = mm / 1000f
                    if (d > 0.2f && d < 6f) vals.add(d)
                }
            }
            if (vals.size < 3) return null
            // The LED sits on the prop; gaps between branches read as whatever is behind, so take a near value.
            vals.sort()
            val d = vals[vals.size / 4]
            return Vec3.of(camera.pose.transformPoint(floatArrayOf(lx * d, ly * d, -d)))   // depth is along the camera's axis
        } finally {
            img.close()
        }
    }
}
