package io.github.spinbot.espectacle

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.util.TypedValue
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

// Small helpers for building the (few) screens in code.

fun Context.dp(v: Int) = (v * resources.displayMetrics.density).toInt()

fun Context.text(s: CharSequence = "", sizeSp: Float = 15f, color: Int = Color.WHITE, bold: Boolean = false) = TextView(this).apply {
    text = s
    setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp)
    setTextColor(color)
    if (bold) setTypeface(typeface, android.graphics.Typeface.BOLD)
}

fun Context.button(label: String, onClick: () -> Unit) = Button(this).apply {
    text = label
    isAllCaps = false
    setOnClickListener { onClick() }
}

fun Context.column(vararg children: View) = LinearLayout(this).apply {
    orientation = LinearLayout.VERTICAL
    children.forEach { addView(it) }
}

fun Context.row(vararg children: View, weights: Boolean = true) = LinearLayout(this).apply {
    orientation = LinearLayout.HORIZONTAL
    children.forEach { addView(it, if (weights) LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f) else LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT)) }
}

fun rounded(color: Int, radiusPx: Float) = GradientDrawable().apply { setColor(color); cornerRadius = radiusPx }

const val ACCENT = 0xFF6FCF8E.toInt()
const val MUTED = 0xFFAAB2BD.toInt()
const val WARN = 0xFFF0B45A.toInt()

/** Keeps a full-screen layout's content clear of the status and navigation bars (Android 15 draws edge to edge). */
@Suppress("DEPRECATION")
fun View.padForSystemBars(extraPx: Int) {
    setOnApplyWindowInsetsListener { v, insets ->
        val (l, t, r, b) = if (android.os.Build.VERSION.SDK_INT >= 30) {
            val i = insets.getInsets(android.view.WindowInsets.Type.systemBars() or android.view.WindowInsets.Type.displayCutout())
            listOf(i.left, i.top, i.right, i.bottom)
        } else listOf(insets.systemWindowInsetLeft, insets.systemWindowInsetTop, insets.systemWindowInsetRight, insets.systemWindowInsetBottom)
        v.setPadding(l + extraPx, t + extraPx, r + extraPx, b + extraPx)
        insets
    }
    requestApplyInsets()
}
