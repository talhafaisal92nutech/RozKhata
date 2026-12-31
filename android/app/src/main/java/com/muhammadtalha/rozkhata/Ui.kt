package com.muhammadtalha.rozkhata

/* RozKhata — Roz ka hisaab, saaf nazar.
   © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
   Shared UI pieces: logo, brand marks, cards, fields, charts. */

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.filled.AccountBalanceWallet
import androidx.compose.material.icons.filled.Book
import androidx.compose.material.icons.filled.Coffee
import androidx.compose.material.icons.filled.DirectionsBus
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.Flight
import androidx.compose.material.icons.filled.Handshake
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LocalGasStation
import androidx.compose.material.icons.filled.Movie
import androidx.compose.material.icons.filled.Payments
import androidx.compose.material.icons.filled.Receipt
import androidx.compose.material.icons.filled.Restaurant
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.filled.Smartphone
import androidx.compose.material.icons.filled.Subscriptions
import androidx.compose.material.icons.filled.Wifi
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import java.text.NumberFormat
import java.util.Locale
import kotlin.math.max

fun parseColour(hex: String, fallback: Color = Color(0xFF0847B4)): Color = try {
    val h = hex.removePrefix("#")
    val v = if (h.length == 3) h.map { "$it$it" }.joinToString("") else h.padEnd(6, '0').take(6)
    Color(android.graphics.Color.parseColor("#$v"))
} catch (e: Exception) {
    fallback
}

fun luminanceOf(c: Color): Double {
    fun ch(x: Float): Double {
        val d = x.toDouble()
        return if (d <= 0.03928) d / 12.92 else Math.pow((d + 0.055) / 1.055, 2.4)
    }
    return 0.2126 * ch(c.red) + 0.7152 * ch(c.green) + 0.0722 * ch(c.blue)
}

fun readableOn(bg: Color): Color =
    if (luminanceOf(bg) > 0.35) Color(0xFF0B1120) else Color.White

class Palette(theme: ThemeChoice) {
    val header: Color = parseColour(theme.header)
    val bg: Color = parseColour(theme.bg, Color(0xFFECDFC4))
    val accent: Color = parseColour(theme.accent)
    val green: Color = parseColour(theme.green, Color(0xFF08663F))
    val red: Color = parseColour(theme.red, Color(0xFFB01E12))
    val dark: Boolean = luminanceOf(bg) < 0.18
    val surface: Color = if (dark) mix(bg, Color.White, 0.08f) else mix(bg, Color.White, 0.72f)
    val surfaceAlt: Color = if (dark) mix(bg, Color.White, 0.16f) else mix(bg, Color(0xFF8A6D2F), 0.16f)
    val text: Color = if (dark) Color(0xFFF5F1E8) else Color(0xFF0B1120)
    val dim: Color = if (dark) Color(0xFFCFD6E4) else Color(0xFF27324A)
    val border: Color = if (dark) mix(bg, Color.White, 0.34f) else mix(bg, Color(0xFF6D5A38), 0.42f)
    val onHeader: Color = readableOn(header)
    val onAccent: Color = readableOn(accent)

    private fun mix(a: Color, b: Color, amt: Float): Color = Color(
        red = a.red + (b.red - a.red) * amt,
        green = a.green + (b.green - a.green) * amt,
        blue = a.blue + (b.blue - a.blue) * amt
    )
}

fun moneyText(currency: String, amount: Double): String {
    val nf = NumberFormat.getNumberInstance(Locale.ENGLISH)
    nf.maximumFractionDigits = if (amount % 1.0 == 0.0) 0 else 2
    val sign = if (amount < 0) "-" else ""
    return "$sign$currency ${nf.format(kotlin.math.abs(amount))}"
}

/* The RozKhata mark, drawn in code: open khata ledger on a black tile,
   red left page, blue right page, black R, green leg. */
@Composable
fun RozKhataLogo(size: Dp = 40.dp) {
    Canvas(Modifier.size(size)) {
        val s = this.size.minDimension / 48f
        fun p(x: Float, y: Float) = Offset(x * s, y * s)
        drawRoundRect(
            color = Color(0xFF12141A),
            topLeft = p(1.5f, 1.5f), size = Size(45 * s, 45 * s),
            cornerRadius = androidx.compose.ui.geometry.CornerRadius(11 * s, 11 * s)
        )
        fun pathOf(points: List<Pair<Float, Float>>, curves: Boolean = false): Path {
            val path = Path()
            path.moveTo(points[0].first * s, points[0].second * s)
            for (i in 1 until points.size) path.lineTo(points[i].first * s, points[i].second * s)
            path.close()
            return path
        }
        // Pages as smooth shapes using cubic curves, same points as the
        // web and desktop logo.
        val left = Path().apply {
            moveTo(7.5f * s, 12.5f * s)
            cubicTo(12.5f * s, 9.8f * s, 18.5f * s, 9.8f * s, 24f * s, 13.2f * s)
            lineTo(24f * s, 37.5f * s)
            cubicTo(18.5f * s, 34.2f * s, 12.5f * s, 34.2f * s, 7.5f * s, 36.8f * s)
            close()
        }
        val right = Path().apply {
            moveTo(40.5f * s, 12.5f * s)
            cubicTo(35.5f * s, 9.8f * s, 29.5f * s, 9.8f * s, 24f * s, 13.2f * s)
            lineTo(24f * s, 37.5f * s)
            cubicTo(29.5f * s, 34.2f * s, 35.5f * s, 34.2f * s, 40.5f * s, 36.8f * s)
            close()
        }
        val leftInner = Path().apply {
            moveTo(10.8f * s, 15.2f * s)
            cubicTo(15f * s, 13.3f * s, 19.6f * s, 13.3f * s, 24f * s, 15.8f * s)
            lineTo(24f * s, 34.2f * s)
            cubicTo(19.6f * s, 31.9f * s, 15f * s, 31.9f * s, 10.8f * s, 33.6f * s)
            close()
        }
        val rightInner = Path().apply {
            moveTo(37.2f * s, 15.2f * s)
            cubicTo(33f * s, 13.3f * s, 28.4f * s, 13.3f * s, 24f * s, 15.8f * s)
            lineTo(24f * s, 34.2f * s)
            cubicTo(28.4f * s, 31.9f * s, 33f * s, 31.9f * s, 37.2f * s, 33.6f * s)
            close()
        }
        drawPath(left, Color(0xFFE02B20))
        drawPath(right, Color(0xFF1B7FE0))
        drawPath(leftInner, Color.White)
        drawPath(rightInner, Color.White)
        drawLine(Color(0xFFC9D2E0), p(24f, 15.8f), p(24f, 34.2f), strokeWidth = 1.4f * s)
        drawRoundRect(
            color = Color(0xFF12141A), topLeft = p(16.8f, 16.8f),
            size = Size(3.7f * s, 14.6f * s),
            cornerRadius = androidx.compose.ui.geometry.CornerRadius(0.6f * s, 0.6f * s)
        )
        val bowl = Path().apply {
            moveTo(20.5f * s, 18.6f * s)
            lineTo(25.8f * s, 18.6f * s)
            cubicTo(28.9f * s, 18.6f * s, 30.8f * s, 20.2f * s, 30.8f * s, 22.4f * s)
            cubicTo(30.8f * s, 24.6f * s, 28.9f * s, 26.1f * s, 25.8f * s, 26.1f * s)
            lineTo(20.5f * s, 26.1f * s)
        }
        drawPath(
            bowl, Color(0xFF12141A),
            style = Stroke(width = 3.7f * s, join = StrokeJoin.Round)
        )
        drawLine(
            Color(0xFF14A34A), p(24.8f, 26.1f), p(31.2f, 32f),
            strokeWidth = 3.9f * s, cap = StrokeCap.Round
        )
    }
}

/* Real brand logo when the open set has it, otherwise a clean letter
   mark in a brand-ish colour. Never fake art. */
@Composable
fun BrandMark(name: String, brand: String = "", size: Dp = 40.dp, pal: Palette) {
    val icon = brandIcon(brand.ifEmpty { null }) ?: brandIcon(matchBrand(name))
    Box(
        Modifier.size(size)
            .clip(RoundedCornerShape(10.dp))
            .background(if (icon != null) Color.White else parseColour(letterColour(name)))
            .border(1.5.dp, pal.border, RoundedCornerShape(10.dp)),
        contentAlignment = Alignment.Center
    ) {
        if (icon != null) {
            val path = remember(icon.slug) {
                try { PathParser().parsePathString(icon.path).toPath() } catch (e: Exception) { null }
            }
            if (path != null) {
                Canvas(Modifier.size(size * 0.58f)) {
                    val iconScale = this.size.minDimension / 24f
                    withTransform({ scale(iconScale, iconScale, Offset.Zero) }) {
                        drawPath(path, parseColour("#" + icon.hex, Color(0xFF333333)))
                    }
                }
            } else {
                Text(initialsOf(name), color = Color(0xFF333333), fontWeight = FontWeight.ExtraBold)
            }
        } else {
            Text(
                initialsOf(name), color = Color.White,
                fontWeight = FontWeight.ExtraBold,
                fontSize = max(11f, size.value * 0.36f).sp
            )
        }
    }
}

fun categoryIcon(name: String, iconKey: String = ""): ImageVector {
    val key = (iconKey.ifEmpty { name }).lowercase()
    return when {
        "gym" in key || "fitness" in key -> Icons.Filled.FitnessCenter
        "chai" in key || "tea" in key || "coffee" in key -> Icons.Filled.Coffee
        "mess" in key || "food" in key || "restaurant" in key -> Icons.Filled.Restaurant
        "laundry" in key || "cloth" in key -> Icons.Filled.ShoppingBag
        "transport" in key || "bus" in key || "travel" in key -> Icons.Filled.DirectionsBus
        "fuel" in key || "petrol" in key -> Icons.Filled.LocalGasStation
        "shop" in key || "grocery" in key -> Icons.Filled.ShoppingCart
        "phone" in key || "mobile" in key -> Icons.Filled.Smartphone
        "internet" in key || "wifi" in key -> Icons.Filled.Wifi
        "book" in key || "study" in key || "education" in key -> Icons.Filled.School
        "health" in key || "medical" in key -> Icons.Filled.Favorite
        "rent" in key || "home" in key -> Icons.Filled.Home
        "bill" in key -> Icons.Filled.Receipt
        "flight" in key -> Icons.Filled.Flight
        "movie" in key || "entertain" in key -> Icons.Filled.Movie
        "subscription" in key -> Icons.Filled.Subscriptions
        "udhaar" in key || "loan" in key -> Icons.Filled.Handshake
        "cash" in key -> Icons.Filled.Payments
        "bank" in key -> Icons.Filled.AccountBalance
        "wallet" in key -> Icons.Filled.AccountBalanceWallet
        else -> Icons.Filled.Book
    }
}

@Composable
fun SectionCard(pal: Palette, title: String, sub: String = "", content: @Composable () -> Unit) {
    Card(
        Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 6.dp),
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = pal.surface),
        border = androidx.compose.foundation.BorderStroke(1.dp, pal.border)
    ) {
        Column(Modifier.padding(14.dp)) {
            Text(title, color = pal.text, fontWeight = FontWeight.Bold, fontSize = 17.sp)
            if (sub.isNotEmpty()) {
                Text(sub, color = pal.dim, fontSize = 13.sp)
            }
            Spacer(Modifier.height(10.dp))
            content()
        }
    }
}

@Composable
fun EmptyNote(pal: Palette, text: String) {
    Text(text, color = pal.dim, fontSize = 14.sp, modifier = Modifier.padding(vertical = 8.dp))
}

@Composable
fun MoneyField(
    pal: Palette, label: String, value: String,
    onChange: (String) -> Unit, modifier: Modifier = Modifier
) {
    OutlinedTextField(
        value = value, onValueChange = { onChange(it.filter { c -> c.isDigit() || c == '.' }) },
        label = { Text(label) }, singleLine = true,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
        modifier = modifier.fillMaxWidth()
    )
}

@Composable
fun TextFieldPlain(
    label: String, value: String, onChange: (String) -> Unit,
    modifier: Modifier = Modifier, singleLine: Boolean = true
) {
    OutlinedTextField(
        value = value, onValueChange = onChange, label = { Text(label) },
        singleLine = singleLine, modifier = modifier.fillMaxWidth()
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PickField(
    label: String, value: String, options: List<String>,
    onPick: (String) -> Unit, modifier: Modifier = Modifier
) {
    var open by remember { mutableStateOf(false) }
    ExposedDropdownMenuBox(expanded = open, onExpandedChange = { open = it }, modifier = modifier) {
        OutlinedTextField(
            value = value, onValueChange = {}, readOnly = true, label = { Text(label) },
            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = open) },
            modifier = Modifier.menuAnchor().fillMaxWidth()
        )
        ExposedDropdownMenu(expanded = open, onDismissRequest = { open = false }) {
            options.forEach { opt ->
                DropdownMenuItem(
                    text = { Text(opt) },
                    onClick = { onPick(opt); open = false }
                )
            }
        }
    }
}

@Composable
fun CashOnlineToggle(pal: Palette, mode: String, onMode: (String) -> Unit) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        listOf("Cash", "Online").forEach { m ->
            val selected = mode == m
            Box(
                Modifier.weight(1f).clip(RoundedCornerShape(10.dp))
                    .background(if (selected) pal.accent else pal.surfaceAlt)
                    .border(1.dp, pal.border, RoundedCornerShape(10.dp))
                    .clickable { onMode(m) }
                    .padding(vertical = 10.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    m, fontWeight = FontWeight.Bold,
                    color = if (selected) pal.onAccent else pal.text
                )
            }
        }
    }
}

@Composable
fun ConfirmDialog(
    title: String, text: String, confirmLabel: String = "Delete",
    onConfirm: () -> Unit, onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title) },
        text = { Text(text) },
        confirmButton = {
            TextButton(onClick = onConfirm) { Text(confirmLabel) }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}

@Composable
fun PrimaryButton(pal: Palette, label: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    PrimaryButton(pal, label, onClick, modifier)
}

@Composable
fun PrimaryButton(pal: Palette, label: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Button(
        onClick = onClick, modifier = modifier,
        colors = ButtonDefaults.buttonColors(containerColor = pal.accent, contentColor = pal.onAccent),
        shape = RoundedCornerShape(10.dp)
    ) { Text(label, fontWeight = FontWeight.Bold) }
}

/* Real bar chart from actual numbers. Empty periods stay honestly
   zero; a limit line is drawn when a limit is set. */
@Composable
fun BarChart(
    pal: Palette, values: List<Double>, labels: List<String>,
    barColour: Color, limit: Double = 0.0, height: Dp = 150.dp
) {
    val maxVal = max(values.maxOrNull() ?: 0.0, limit).coerceAtLeast(1.0)
    Column {
        Canvas(Modifier.fillMaxWidth().height(height)) {
            val n = values.size.coerceAtLeast(1)
            val slot = size.width / n
            val barW = slot * 0.58f
            val baseY = size.height - 4f
            drawLine(pal.border, Offset(0f, baseY), Offset(size.width, baseY), strokeWidth = 2f)
            values.forEachIndexed { i, v ->
                val h = ((v / maxVal) * (size.height - 18f)).toFloat()
                if (h > 0f) {
                    drawRoundRect(
                        color = if (limit > 0 && v > limit) pal.red else barColour,
                        topLeft = Offset(i * slot + (slot - barW) / 2, baseY - h),
                        size = Size(barW, h),
                        cornerRadius = androidx.compose.ui.geometry.CornerRadius(4f, 4f)
                    )
                }
            }
            if (limit > 0) {
                val y = baseY - ((limit / maxVal) * (size.height - 18f)).toFloat()
                var x = 0f
                while (x < size.width) {
                    drawLine(pal.red, Offset(x, y), Offset(minOf(x + 12f, size.width), y), strokeWidth = 2.5f)
                    x += 20f
                }
            }
        }
        Row(Modifier.fillMaxWidth()) {
            labels.forEach { label ->
                Text(
                    label, color = pal.dim, fontSize = 10.sp,
                    modifier = Modifier.weight(1f), textAlign = androidx.compose.ui.text.style.TextAlign.Center
                )
            }
        }
    }
}

/* Horizontal budget bar: green, then amber, then red as it fills. */
@Composable
fun BudgetBar(pal: Palette, spent: Double, limit: Double) {
    val frac = if (limit > 0) (spent / limit).toFloat().coerceIn(0f, 1f) else 0f
    val colour = when {
        limit <= 0 -> pal.accent
        spent > limit -> pal.red
        frac > 0.85f -> Color(0xFFD97706)
        frac > 0.65f -> Color(0xFFEAB308)
        else -> pal.green
    }
    Box(
        Modifier.fillMaxWidth().height(10.dp).clip(RoundedCornerShape(5.dp))
            .background(pal.surfaceAlt)
    ) {
        if (frac > 0f) {
            Box(
                Modifier.fillMaxWidth(frac).height(10.dp)
                    .clip(RoundedCornerShape(5.dp)).background(colour)
            )
        }
    }
}

@Composable
fun RowLine(pal: Palette, left: String, right: String, rightColour: Color? = null, bold: Boolean = false) {
    Row(
        Modifier.fillMaxWidth().padding(vertical = 3.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(left, color = pal.text, fontSize = 14.sp,
            fontWeight = if (bold) FontWeight.Bold else FontWeight.Normal)
        Spacer(Modifier.width(10.dp))
        Text(right, color = rightColour ?: pal.text, fontSize = 14.sp,
            fontWeight = if (bold) FontWeight.Bold else FontWeight.SemiBold)
    }
}

@Composable
fun ChipRow(pal: Palette, options: List<String>, selected: String, onPick: (String) -> Unit) {
    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        options.forEach { opt ->
            val sel = opt == selected
            Box(
                Modifier.clip(RoundedCornerShape(16.dp))
                    .background(if (sel) pal.accent else pal.surfaceAlt)
                    .border(1.dp, pal.border, RoundedCornerShape(16.dp))
                    .clickable { onPick(opt) }
                    .padding(horizontal = 12.dp, vertical = 6.dp)
            ) {
                Text(opt, color = if (sel) pal.onAccent else pal.text,
                    fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

@Composable
fun ScreenTitle(pal: Palette, title: String, sub: String = "") {
    Column(Modifier.padding(horizontal = 16.dp, vertical = 10.dp)) {
        Text(title, color = pal.text, fontWeight = FontWeight.ExtraBold, fontSize = 24.sp)
        if (sub.isNotEmpty()) Text(sub, color = pal.dim, fontSize = 14.sp)
    }
}
