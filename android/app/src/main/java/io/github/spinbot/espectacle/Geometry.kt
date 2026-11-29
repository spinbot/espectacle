package io.github.spinbot.espectacle

import kotlin.math.sqrt

/** A point or direction in metres. ARCore world space: Y up (gravity), right-handed. */
data class Vec3(val x: Float, val y: Float, val z: Float) {
    operator fun plus(o: Vec3) = Vec3(x + o.x, y + o.y, z + o.z)
    operator fun minus(o: Vec3) = Vec3(x - o.x, y - o.y, z - o.z)
    operator fun times(s: Float) = Vec3(x * s, y * s, z * s)
    operator fun div(s: Float) = Vec3(x / s, y / s, z / s)
    infix fun dot(o: Vec3) = x * o.x + y * o.y + z * o.z
    val length get() = sqrt(this dot this)
    fun normalized(): Vec3 { val l = length; return if (l > 0f) this / l else this }
    fun distance(o: Vec3) = (this - o).length

    companion object {
        val ZERO = Vec3(0f, 0f, 0f)
        fun of(a: FloatArray) = Vec3(a[0], a[1], a[2])
    }
}

/** How a mapped LED's position was found. Same numbers as the iOS app and the server (MapQuality). */
object Quality {
    const val UNKNOWN = 0        // never seen, nothing to estimate from
    const val INTERPOLATED = 1   // estimated from neighbours on the wire
    const val DEPTH = 2          // one camera ray plus depth (LiDAR on iPhone, ARCore depth here)
    const val TRIANGULATED = 3   // two or more camera rays from different viewpoints
}

/** One sighting of one LED: a ray from the camera through the bright spot, plus the depth hit along it. */
data class Observation(
    val origin: Vec3,
    val dir: Vec3,              // unit length, world space
    val depth: Vec3?,           // world space
    val strength: Float,        // brightness change that triggered the detection (0..255)
    val pass: Int,
)

data class SolvedLED(val p: Vec3, val quality: Int)

/** One LED of a saved map, in the prop's own space (as stored by the server). */
data class MappedLED(val x: Float, val y: Float, val z: Float, val quality: Int, val rescan: Boolean = false) {
    val isGood get() = quality == Quality.TRIANGULATED && !rescan
    val p get() = Vec3(x, y, z)
}
