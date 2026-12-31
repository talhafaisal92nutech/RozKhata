package com.muhammadtalha.rozkhata

/* RozKhata — Roz ka hisaab, saaf nazar.
   © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
   Subscriptions, bills, calendar and reports. */

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Switch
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import java.time.LocalDate
import java.time.YearMonth

@Composable
fun SubscriptionsScreen(holder: AppHolder) {
    val pal = holder.pal
    var editing by remember { mutableStateOf<Sub?>(null) }
    var adding by remember { mutableStateOf(false) }
    var confirmDelete by remember { mutableStateOf<Sub?>(null) }
    val math = MonthMath(holder.state, holder.month)
    val todayDay = LocalDate.now().dayOfMonth

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Subscriptions", "Monthly charges and renewal days")
            SectionCard(pal, "Every month") {
                RowLine(pal, "Sticker price total", holder.money(math.subsBase), bold = true)
                if (math.subsHigh > math.subsBase) {
                    RowLine(
                        pal, "With bank fee and tax (estimate)",
                        "${holder.money(math.subsLow)} – ${holder.money(math.subsHigh)}", pal.red
                    )
                    Text(
                        "Estimate only. The real charge is whatever your bank statement shows.",
                        color = pal.dim, fontSize = 12.sp
                    )
                }
            }
            if (holder.state.subscriptions.isEmpty()) {
                SectionCard(pal, "No subscriptions yet") {
                    EmptyNote(pal, "Add Netflix, Spotify, iCloud or anything that charges you every month. Its real logo will show by itself.")
                }
            }
        }
        items(holder.state.subscriptions, key = { it.id }) { sub ->
            val est = subEst(sub, holder.st)
            SectionCard(pal, sub.name) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    BrandMark(sub.name, sub.brand, 44.dp, pal)
                    Spacer(Modifier.width(10.dp))
                    Column(Modifier.weight(1f)) {
                        Text(
                            listOf(sub.plan, payMode(sub.account), sub.account)
                                .filter { it.isNotEmpty() }.joinToString(" · "),
                            color = pal.dim, fontSize = 13.sp
                        )
                        Text(
                            holder.money(sub.price) +
                                if (est.second > sub.price) "  (about ${holder.money(est.second)} charged)" else "",
                            color = pal.text, fontWeight = FontWeight.Bold
                        )
                        if (sub.renewalDay != null) {
                            val daysLeft = if (sub.renewalDay!! >= todayDay)
                                sub.renewalDay!! - todayDay
                            else sub.renewalDay!! + daysInMonth(holder.month) - todayDay
                            Text(
                                "Renews on day ${sub.renewalDay} · in $daysLeft day${if (daysLeft == 1) "" else "s"}",
                                color = if (daysLeft <= 3 && sub.active) pal.red else pal.dim,
                                fontSize = 13.sp,
                                fontWeight = if (daysLeft <= 3 && sub.active) FontWeight.Bold else FontWeight.Normal
                            )
                        } else {
                            Text("Renewal day not set", color = pal.dim, fontSize = 13.sp)
                        }
                    }
                    Switch(
                        checked = sub.active,
                        onCheckedChange = {
                            sub.active = it
                            holder.save("${if (it) "Turned on" else "Turned off"} ${sub.name}")
                        }
                    )
                }
                Row {
                    TextButton(onClick = { editing = sub }) {
                        Icon(Icons.Filled.Edit, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp)); Text("Edit")
                    }
                    TextButton(onClick = { confirmDelete = sub }) {
                        Icon(Icons.Filled.Delete, contentDescription = null, tint = pal.red, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp)); Text("Delete", color = pal.red)
                    }
                }
            }
        }
        item {
            Box(Modifier.fillMaxWidth().padding(14.dp)) {
                PrimaryButton(pal, "Add subscription", { adding = true }, Modifier.fillMaxWidth())
            }
            Spacer(Modifier.height(80.dp))
        }
    }

    if (adding || editing != null) {
        SubEditorDialog(holder, editing) { adding = false; editing = null }
    }
    confirmDelete?.let { sub ->
        ConfirmDialog(
            "Delete subscription?", sub.name,
            onConfirm = {
                holder.state.subscriptions.removeAll { it.id == sub.id }
                holder.save("Deleted subscription ${sub.name}")
                confirmDelete = null
            },
            onDismiss = { confirmDelete = null }
        )
    }
}

@Composable
fun SubEditorDialog(holder: AppHolder, existing: Sub?, onDone: () -> Unit) {
    val pal = holder.pal
    var name by remember { mutableStateOf(existing?.name ?: "") }
    var plan by remember { mutableStateOf(existing?.plan ?: "") }
    var price by remember { mutableStateOf(existing?.let { trimNum(it.price) } ?: "") }
    var account by remember { mutableStateOf(existing?.account ?: holder.st.accounts.firstOrNull() ?: "Cash") }
    var renewal by remember { mutableStateOf(existing?.renewalDay?.toString() ?: "") }
    var localChoice by remember {
        mutableStateOf(when (existing?.local) { true -> "Local"; false -> "International"; null -> "Not sure" })
    }
    var active by remember { mutableStateOf(existing?.active ?: true) }

    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDone,
        title = { Text(if (existing == null) "Add subscription" else "Edit subscription") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    BrandMark(name.ifEmpty { "?" }, size = 44.dp, pal = pal)
                    Spacer(Modifier.width(10.dp))
                    Text(
                        if (matchBrand(name) != null) "Logo matched by itself."
                        else "No logo in the open set, a letter mark will show.",
                        color = pal.dim, fontSize = 13.sp
                    )
                }
                TextFieldPlain("Name (Netflix, Spotify...)", name, { name = it })
                TextFieldPlain("Plan (Premium, Individual...)", plan, { plan = it })
                MoneyField(pal, "Price every month", price, { price = it })
                CashOnlineToggle(pal, payMode(account)) { mode ->
                    account = if (mode == "Cash") "Cash"
                    else holder.st.accounts.firstOrNull { !isCashAccount(it) } ?: "Cash"
                }
                PickField("Paid from", account, holder.st.accounts, { account = it })
                TextFieldPlain("Renewal day of month (1-31)", renewal, {
                    renewal = it.filter { c -> c.isDigit() }.take(2)
                })
                Text("Charged locally or internationally?", color = pal.text, fontWeight = FontWeight.SemiBold)
                ChipRow(pal, listOf("Local", "International", "Not sure"), localChoice) { localChoice = it }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = active, onCheckedChange = { active = it })
                    Text("Active", color = pal.text)
                }
            }
        },
        confirmButton = {
            PrimaryButton(pal, "Save") {
                if (name.isBlank()) return@PrimaryButton
                val p = price.toDoubleOrNull() ?: 0.0
                val day = renewal.toIntOrNull()?.coerceIn(1, 31)
                val local = when (localChoice) { "Local" -> true; "International" -> false; else -> null }
                if (existing != null) {
                    existing.name = name.trim(); existing.plan = plan.trim()
                    existing.price = p; existing.account = account
                    existing.renewalDay = day; existing.local = local
                    existing.active = active; existing.brand = matchBrand(name) ?: ""
                    holder.save("Edited subscription ${existing.name}")
                } else {
                    holder.state.subscriptions.add(
                        Sub(uid(), name.trim(), plan.trim(), p, account, day, local,
                            active, matchBrand(name) ?: "")
                    )
                    holder.save("Added subscription ${name.trim()}")
                }
                onDone()
            }
        },
        dismissButton = { TextButton(onClick = onDone) { Text("Cancel") } }
    )
}

@Composable
fun BillsScreen(holder: AppHolder) {
    val pal = holder.pal
    var editing by remember { mutableStateOf<Bill?>(null) }
    var adding by remember { mutableStateOf(false) }
    var confirmDelete by remember { mutableStateOf<Bill?>(null) }
    val math = MonthMath(holder.state, holder.month)
    val sorted = holder.state.bills.sortedWith(compareBy<Bill> { it.paid }.thenBy { it.due })

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Bills", "What is still to pay, and when")
            SectionCard(pal, "Still to pay") {
                RowLine(pal, "Unpaid bills counted this month", holder.money(math.billsUnpaid), pal.red, bold = true)
                Text(
                    "Unpaid bills are kept aside in the balance, so the safe-to-spend number stays honest.",
                    color = pal.dim, fontSize = 12.sp
                )
            }
            if (sorted.isEmpty()) {
                SectionCard(pal, "No bills yet") {
                    EmptyNote(pal, "Add rent, mess, internet or any bill with a due date.")
                }
            }
        }
        items(sorted, key = { it.id }) { bill ->
            SectionCard(pal, bill.name) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    BrandMark(bill.name, size = 40.dp, pal = pal)
                    Spacer(Modifier.width(10.dp))
                    Column(Modifier.weight(1f)) {
                        Text(holder.money(bill.amount), color = pal.text, fontWeight = FontWeight.Bold)
                        Text(
                            "Due ${fmtDate(bill.due)} · ${payMode(bill.account)} · ${bill.account}" +
                                if (bill.recurring) " · every month" else "",
                            color = if (!bill.paid && bill.due < todayISO()) pal.red else pal.dim,
                            fontSize = 13.sp
                        )
                        if (bill.note.isNotEmpty()) Text(bill.note, color = pal.dim, fontSize = 13.sp)
                    }
                    if (bill.paid) {
                        Text("Paid", color = pal.green, fontWeight = FontWeight.Bold)
                    }
                }
                Row {
                    if (!bill.paid) {
                        TextButton(onClick = {
                            // One atomic change: entry added and bill closed
                            // together, so the amount is never counted twice.
                            holder.state.transactions.add(
                                Tx(uid(), "expense", bill.name, bill.amount, todayISO(),
                                    "Bills", bill.account, note = "Bill paid")
                            )
                            bill.paid = true
                            holder.save("Paid bill ${bill.name}")
                        }) { Text("Mark paid") }
                    } else {
                        TextButton(onClick = {
                            bill.paid = false
                            holder.save("Reopened bill ${bill.name}")
                        }) { Text("Mark unpaid") }
                    }
                    TextButton(onClick = { editing = bill }) { Text("Edit") }
                    TextButton(onClick = { confirmDelete = bill }) { Text("Delete", color = pal.red) }
                }
            }
        }
        item {
            Box(Modifier.fillMaxWidth().padding(14.dp)) {
                PrimaryButton(pal, "Add bill", { adding = true }, Modifier.fillMaxWidth())
            }
            Spacer(Modifier.height(80.dp))
        }
    }

    if (adding || editing != null) {
        BillEditorDialog(holder, editing) { adding = false; editing = null }
    }
    confirmDelete?.let { bill ->
        ConfirmDialog(
            "Delete bill?", bill.name,
            onConfirm = {
                holder.state.bills.removeAll { it.id == bill.id }
                holder.save("Deleted bill ${bill.name}")
                confirmDelete = null
            },
            onDismiss = { confirmDelete = null }
        )
    }
}

@Composable
fun BillEditorDialog(holder: AppHolder, existing: Bill?, onDone: () -> Unit) {
    val pal = holder.pal
    var name by remember { mutableStateOf(existing?.name ?: "") }
    var amount by remember { mutableStateOf(existing?.let { trimNum(it.amount) } ?: "") }
    var due by remember { mutableStateOf(existing?.due ?: todayISO()) }
    var account by remember { mutableStateOf(existing?.account ?: holder.st.accounts.firstOrNull() ?: "Cash") }
    var recurring by remember { mutableStateOf(existing?.recurring ?: false) }
    var note by remember { mutableStateOf(existing?.note ?: "") }

    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDone,
        title = { Text(if (existing == null) "Add bill" else "Edit bill") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                TextFieldPlain("Bill name", name, { name = it })
                MoneyField(pal, "Amount", amount, { amount = it })
                TextFieldPlain("Due date (yyyy-mm-dd)", due, { due = it })
                CashOnlineToggle(pal, payMode(account)) { mode ->
                    account = if (mode == "Cash") "Cash"
                    else holder.st.accounts.firstOrNull { !isCashAccount(it) } ?: "Cash"
                }
                PickField("Paid from", account, holder.st.accounts, { account = it })
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = recurring, onCheckedChange = { recurring = it })
                    Text("Repeats every month", color = pal.text)
                }
                TextFieldPlain("Note (optional)", note, { note = it })
            }
        },
        confirmButton = {
            PrimaryButton(pal, "Save") {
                if (name.isBlank()) return@PrimaryButton
                val amt = amount.toDoubleOrNull() ?: 0.0
                if (existing != null) {
                    existing.name = name.trim(); existing.amount = amt
                    existing.due = due; existing.account = account
                    existing.recurring = recurring; existing.note = note.trim()
                    holder.save("Edited bill ${existing.name}")
                } else {
                    holder.state.bills.add(
                        Bill(uid(), name.trim(), amt, due, account, recurring, false, note.trim())
                    )
                    holder.save("Added bill ${name.trim()}")
                }
                onDone()
            }
        },
        dismissButton = { TextButton(onClick = onDone) { Text("Cancel") } }
    )
}

@Composable
fun CalendarScreen(holder: AppHolder, openDay: (String) -> Unit) {
    val pal = holder.pal
    var selected by remember { mutableStateOf(todayISO()) }
    val ym = try { YearMonth.parse(holder.month) } catch (e: Exception) { YearMonth.now() }
    val firstDay = ym.atDay(1)
    val startOffset = firstDay.dayOfWeek.value - 1 // Monday first
    val dim = ym.lengthOfMonth()
    val dayTotals = holder.state.transactions
        .filter { it.type == "expense" && monthOf(it.date) == holder.month }
        .groupBy { it.date }
        .mapValues { (_, txs) -> txs.sumOf { it.amount } }
    val selectedTxs = holder.state.transactions.filter { it.date == selected }
        .sortedByDescending { it.id }

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Calendar", "Spending laid out by day")
            MonthPicker(holder)
            SectionCard(pal, monthLabel(holder.month)) {
                Row(Modifier.fillMaxWidth()) {
                    listOf("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun").forEach { d ->
                        Text(
                            d, color = pal.dim, fontSize = 12.sp, fontWeight = FontWeight.Bold,
                            modifier = Modifier.weight(1f),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center
                        )
                    }
                }
                Spacer(Modifier.height(6.dp))
                val cells = startOffset + dim
                val rows = (cells + 6) / 7
                for (r in 0 until rows) {
                    Row(Modifier.fillMaxWidth()) {
                        for (c in 0 until 7) {
                            val dayNum = r * 7 + c - startOffset + 1
                            if (dayNum in 1..dim) {
                                val date = ym.atDay(dayNum).toString()
                                val total = dayTotals[date] ?: 0.0
                                val isToday = date == todayISO()
                                val isSelected = date == selected
                                Box(
                                    Modifier.weight(1f).aspectRatio(0.82f).padding(2.dp)
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(
                                            when {
                                                isSelected -> pal.accent
                                                isToday -> pal.surfaceAlt
                                                else -> pal.surface
                                            }
                                        )
                                        .border(
                                            if (isToday) 2.dp else 1.dp,
                                            if (isToday) pal.accent else pal.border,
                                            RoundedCornerShape(8.dp)
                                        )
                                        .clickable { selected = date }
                                        .padding(3.dp)
                                ) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
                                        Text(
                                            dayNum.toString(),
                                            color = if (isSelected) pal.onAccent else pal.text,
                                            fontWeight = FontWeight.Bold, fontSize = 13.sp
                                        )
                                        if (total > 0) {
                                            Text(
                                                trimNum(total),
                                                color = if (isSelected) pal.onAccent else pal.red,
                                                fontSize = 9.sp, fontWeight = FontWeight.SemiBold
                                            )
                                        }
                                    }
                                }
                            } else {
                                Spacer(Modifier.weight(1f))
                            }
                        }
                    }
                }
            }
            SectionCard(pal, fmtDate(selected)) {
                if (selectedTxs.isEmpty()) {
                    EmptyNote(pal, "No entries on this day.")
                } else {
                    selectedTxs.forEach { tx -> EntryRow(holder, tx, onEdit = { openDay(selected) }) }
                }
            }
            Spacer(Modifier.height(80.dp))
        }
    }
}

@Composable
fun ReportsScreen(holder: AppHolder) {
    val pal = holder.pal
    val state = holder.state
    val math = MonthMath(state, holder.month)
    val catRows = state.categories.map { it.name to math.catSpent(it.name) }
        .filter { it.second > 0 }.sortedByDescending { it.second }
    val catTotal = catRows.sumOf { it.second }.coerceAtLeast(1.0)
    val sixMonths = (5 downTo 0).map { back ->
        val m = shiftMonth(holder.month, -back)
        val mm = MonthMath(state, m)
        Triple(m, mm.income, mm.spentOther + mm.subsLine)
    }
    val biggest = state.transactions
        .filter { it.type == "expense" && monthOf(it.date) == holder.month }
        .sortedByDescending { it.amount }.take(5)

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Reports", "Real numbers from your own entries")
            MonthPicker(holder)
            SectionCard(pal, "Spending by category", monthLabel(holder.month)) {
                if (catRows.isEmpty()) {
                    EmptyNote(pal, "No spending recorded this month yet.")
                } else {
                    catRows.forEach { (name, spent) ->
                        val cat = state.categories.find { it.name == name }
                        RowLine(
                            pal, name,
                            "${holder.money(spent)} · ${(spent / catTotal * 100).toInt()}%"
                        )
                        BudgetBar(pal, spent, catTotal)
                        Spacer(Modifier.height(6.dp))
                    }
                }
            }
            SectionCard(pal, "Last 6 months", "Money in against money out") {
                BarChart(
                    pal, sixMonths.map { it.third },
                    sixMonths.map { monthLabel(it.first).take(3) },
                    pal.red
                )
                Spacer(Modifier.height(8.dp))
                BarChart(
                    pal, sixMonths.map { it.second },
                    sixMonths.map { monthLabel(it.first).take(3) },
                    pal.green
                )
                Text("Top chart: spent. Bottom chart: income.", color = pal.dim, fontSize = 12.sp)
            }
            SectionCard(pal, "Cash against Online", monthLabel(holder.month)) {
                RowLine(pal, "Cash spent", holder.money(math.cashSpent), pal.red)
                BudgetBar(pal, math.cashSpent, (math.cashSpent + math.onlineSpent).coerceAtLeast(1.0))
                Spacer(Modifier.height(6.dp))
                RowLine(pal, "Online spent", holder.money(math.onlineSpent), pal.red)
                BudgetBar(pal, math.onlineSpent, (math.cashSpent + math.onlineSpent).coerceAtLeast(1.0))
            }
            SectionCard(pal, "Biggest expenses", monthLabel(holder.month)) {
                if (biggest.isEmpty()) EmptyNote(pal, "Nothing yet.")
                else biggest.forEach { tx -> EntryRow(holder, tx, onEdit = {}) }
            }
            Spacer(Modifier.height(80.dp))
        }
    }
}
