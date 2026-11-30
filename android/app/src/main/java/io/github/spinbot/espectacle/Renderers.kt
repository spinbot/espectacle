package io.github.spinbot.espectacle

import android.opengl.GLES11Ext
import android.opengl.GLES20
import com.google.ar.core.Coordinates2d
import com.google.ar.core.Frame
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.FloatBuffer

private fun floats(n: Int): FloatBuffer = ByteBuffer.allocateDirect(n * 4).order(ByteOrder.nativeOrder()).asFloatBuffer()

private fun program(vs: String, fs: String): Int {
    fun shader(type: Int, src: String): Int {
        val s = GLES20.glCreateShader(type)
        GLES20.glShaderSource(s, src)
        GLES20.glCompileShader(s)
        val ok = IntArray(1)
        GLES20.glGetShaderiv(s, GLES20.GL_COMPILE_STATUS, ok, 0)
        if (ok[0] == 0) throw RuntimeException("shader: " + GLES20.glGetShaderInfoLog(s))
        return s
    }
    val p = GLES20.glCreateProgram()
    GLES20.glAttachShader(p, shader(GLES20.GL_VERTEX_SHADER, vs))
    GLES20.glAttachShader(p, shader(GLES20.GL_FRAGMENT_SHADER, fs))
    GLES20.glLinkProgram(p)
    return p
}

/** Draws the camera image full screen (ARCore writes it into an external texture). */
class BackgroundRenderer {
    var textureId = 0; private set
    private var prog = 0
    private var aPos = 0
    private var aTex = 0
    private val quad = floats(8).apply { put(floatArrayOf(-1f, -1f, 1f, -1f, -1f, 1f, 1f, 1f)); position(0) }
    private val uv = floats(8)

    fun create() {
        val t = IntArray(1)
        GLES20.glGenTextures(1, t, 0)
        textureId = t[0]
        GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, textureId)
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE)
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE)
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR)
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR)
        prog = program(
            """
            attribute vec4 a_Position;
            attribute vec2 a_TexCoord;
            varying vec2 v_TexCoord;
            void main() { gl_Position = a_Position; v_TexCoord = a_TexCoord; }
            """.trimIndent(),
            """
            #extension GL_OES_EGL_image_external : require
            precision mediump float;
            varying vec2 v_TexCoord;
            uniform samplerExternalOES sTexture;
            void main() { gl_FragColor = texture2D(sTexture, v_TexCoord); }
            """.trimIndent(),
        )
        aPos = GLES20.glGetAttribLocation(prog, "a_Position")
        aTex = GLES20.glGetAttribLocation(prog, "a_TexCoord")
    }

    fun draw(frame: Frame) {
        if (frame.hasDisplayGeometryChanged()) {
            quad.position(0); uv.position(0)
            frame.transformCoordinates2d(Coordinates2d.OPENGL_NORMALIZED_DEVICE_COORDINATES, quad, Coordinates2d.TEXTURE_NORMALIZED, uv)
            quad.position(0); uv.position(0)
        }
        if (frame.timestamp == 0L) return     // the camera hasn't produced an image yet
        GLES20.glDisable(GLES20.GL_DEPTH_TEST)
        GLES20.glDepthMask(false)
        GLES20.glUseProgram(prog)
        GLES20.glActiveTexture(GLES20.GL_TEXTURE0)
        GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, textureId)
        GLES20.glVertexAttribPointer(aPos, 2, GLES20.GL_FLOAT, false, 0, quad)
        GLES20.glVertexAttribPointer(aTex, 2, GLES20.GL_FLOAT, false, 0, uv)
        GLES20.glEnableVertexAttribArray(aPos)
        GLES20.glEnableVertexAttribArray(aTex)
        GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4)
        GLES20.glDisableVertexAttribArray(aPos)
        GLES20.glDisableVertexAttribArray(aTex)
        GLES20.glDepthMask(true)
    }
}

/** Round dots where LEDs were located: green = from two sides, yellow = depth only, grey = estimated. */
class MarkerRenderer {
    private var prog = 0
    private var aPos = 0
    private var aColor = 0
    private var uMvp = 0
    private var uSize = 0
    private var buf = floats(6 * 64)
    private var count = 0
    private var version = -1

    fun create() {
        prog = program(
            """
            uniform mat4 u_Mvp;
            uniform float u_Size;
            attribute vec3 a_Position;
            attribute vec3 a_Color;
            varying vec3 v_Color;
            void main() { gl_Position = u_Mvp * vec4(a_Position, 1.0); gl_PointSize = u_Size; v_Color = a_Color; }
            """.trimIndent(),
            """
            precision mediump float;
            varying vec3 v_Color;
            void main() {
                vec2 d = gl_PointCoord - vec2(0.5);
                float r = dot(d, d);
                if (r > 0.25) discard;
                gl_FragColor = vec4(r > 0.16 ? vec3(0.0) : v_Color, 1.0);
            }
            """.trimIndent(),
        )
        aPos = GLES20.glGetAttribLocation(prog, "a_Position")
        aColor = GLES20.glGetAttribLocation(prog, "a_Color")
        uMvp = GLES20.glGetUniformLocation(prog, "u_Mvp")
        uSize = GLES20.glGetUniformLocation(prog, "u_Size")
    }

    fun draw(markers: List<Marker>, markersVersion: Int, viewProj: FloatArray, sizePx: Float) {
        if (markersVersion != version) {
            version = markersVersion
            if (buf.capacity() < markers.size * 6) buf = floats(markers.size * 6 + 64)
            buf.clear()
            for (m in markers) {
                val c = when (m.quality) {
                    Quality.TRIANGULATED -> floatArrayOf(0.2f, 0.85f, 0.35f)
                    Quality.DEPTH -> floatArrayOf(1f, 0.8f, 0.1f)
                    MARKER_PLACED -> floatArrayOf(0.35f, 0.75f, 1f)       // put on a line by hand
                    MARKER_SELECTED -> floatArrayOf(1f, 1f, 1f)           // the LED being stepped to
                    else -> floatArrayOf(0.6f, 0.6f, 0.6f)
                }
                buf.put(m.p.x); buf.put(m.p.y); buf.put(m.p.z); buf.put(c)
            }
            count = markers.size
        }
        if (count == 0) return
        GLES20.glUseProgram(prog)
        GLES20.glUniformMatrix4fv(uMvp, 1, false, viewProj, 0)
        GLES20.glUniform1f(uSize, sizePx)
        buf.position(0)
        GLES20.glVertexAttribPointer(aPos, 3, GLES20.GL_FLOAT, false, 24, buf)
        buf.position(3)
        GLES20.glVertexAttribPointer(aColor, 3, GLES20.GL_FLOAT, false, 24, buf)
        buf.position(0)
        GLES20.glEnableVertexAttribArray(aPos)
        GLES20.glEnableVertexAttribArray(aColor)
        GLES20.glDrawArrays(GLES20.GL_POINTS, 0, count)
        GLES20.glDisableVertexAttribArray(aPos)
        GLES20.glDisableVertexAttribArray(aColor)
    }
}
