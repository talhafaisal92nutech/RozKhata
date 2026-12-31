package com.muhammadtalha.rozkhata

/* RozKhata — Roz ka hisaab, saaf nazar.
   © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
   Main screens: dashboard, entries, budgets, subscriptions, bills. */

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import java.time.LocalDate
import kotlin.math.max

enum class Screen {
    Dashboard, Entries, Budgets, Calendar, More,
    Subscriptions, Bills, Reports, Udhaar, Goals, Tools,
    Mess, Laundry, Settings, Help
}

class AppHolder(val store: LedgerStore) {
    var revision by mutableStateOf(0)
    var month by mutableStateOf(monthOf(todayISO()))
    var toast by mutableStateOf("")

    val state: LedgerState get() = store.state
    val st: Settings get() = store.state.settings
    val pal: Palette get() = Palette(st.theme)

    fun save(message: String? = null) {
        store.save(message)
        revision++
    }

    fun refresh() {
        revision++
    }

    fun money(amount: Double): String = moneyText(st.currency, amount)
}

@Composable
fun MonthPicker(holder: AppHolder) {
    val pal = holder.pal
    Row(
        Modifier.fillMaxWidth().padding(horizontal = 14.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        IconButton(onClick = { holder.month = shiftMonth(holder.month, -1) }) {
            Icon(Icons.Filled.ChevronLeft, contentDescription = "Previous month", tint = pal.text)
        }
        Text(monthLabel(holder.month), color = pal.text, fontWeight = FontWeight.Bold, fontSize = 16.sp)
        IconButton(onClick = { holder.month = shiftMonth(holder.month, 1) }) {
            Icon(Icons.Filled.ChevronRight, contentDescription = "Next month", tint = pal.text)
        }
    }
}

@Composable
fun DashboardScreen(holder: AppHolder, go: (Screen) -> Unit, addEntry: () -> Unit) {
    val pal = holder.pal
    val state = holder.state
    val math = MonthMath(state, holder.month)
    val today = todayISO()
    val weekStart = LocalDate.now().minusDays(6).toString()
    fun spentBetween(from: String, to: String): Double = state.transactions
        .filter { it.type == "expense" && it.date in from..to && inMainCurrency(holder.st, it.account) }
        .sumOf { it.amount }
    val todaySpent = spentBetween(today, today)
    val weekSpent = spentBetween(weekStart, today)
    val monthSpent = math.spentOther + math.subsLine
    val yearSpent = state.transactions
        .filter { it.type == "expense" && it.date.startsWith(today.substring(0, 4)) && inMainCurrency(holder.st, it.account) }
        .sumOf { it.amount }
    val last7 = (6 downTo 0).map { d ->
        val date = LocalDate.now().minusDays(d.toLong())
        date to spentBetween(date.toString(), date.toString())
    }
    val cashBalance = holder.st.cashWithdraw - math.cashSpent
    val onlineBalance = holder.st.bankKeep - math.onlineSpent - math.subsLine

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            // Balance header in the khata style: strong colour, big number.
            Box(
                Modifier.fillMaxWidth().padding(14.dp).clip(RoundedCornerShape(16.dp))
                    .background(pal.header).padding(18.dp)
            ) {
                Column {
                    Text(
                        if (holder.st.profileName.isNotEmpty())
                            "Assalam-o-Alaikum, ${holder.st.profileName}"
                        else "Your ledger",
                        color = pal.onHeader, fontSize = 14.sp
                    )
                    Text("Balance left this month", color = pal.onHeader, fontSize = 13.sp)
                    Text(
                        holder.money(math.remaining), color = pal.onHeader,
                        fontWeight = FontWeight.ExtraBold, fontSize = 34.sp
                    )
                    Text(
                        "Safe to spend today: ${holder.money(max(0.0, math.safeToday))}" +
                            if (holder.st.dailyLimit > 0) "  ·  daily limit ${holder.money(holder.st.dailyLimit)}" else "",
                        color = pal.onHeader, fontSize = 14.sp, fontWeight = FontWeight.SemiBold
                    )
                }
            }
            MonthPicker(holder)
            // Today / Week / Month / Year boxes
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 14.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                listOf(
                    "Today" to todaySpent, "Week" to weekSpent,
                    "Month" to monthSpent, "Year" to yearSpent
                ).forEach { (label, value) ->
                    Box(
                        Modifier.weight(1f).clip(RoundedCornerShape(12.dp))
                            .background(pal.surface).border(1.dp, pal.border, RoundedCornerShape(12.dp))
                            .padding(vertical = 10.dp, horizontal = 4.dp)
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
                            Text(label, color = pal.dim, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            Text(holder.money(value), color = pal.red, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        }
                    }
                }
            }
            Spacer(Modifier.height(6.dp))
            SectionCard(pal, "Last 7 days", "Red dashed line is your daily limit") {
                BarChart(
                    pal, last7.map { it.second },
                    last7.map { it.first.dayOfWeek.name.take(3) },
                    pal.accent, holder.st.dailyLimit
                )
            }
            SectionCard(pal, "Cash and Online", "Where the money sits") {
                RowLine(pal, "Cash balance", holder.money(cashBalance), bold = true)
                RowLine(pal, "Online balance", holder.money(onlineBalance), bold = true)
                RowLine(pal, "Spent in cash", holder.money(math.cashSpent), pal.red)
                RowLine(pal, "Spent online", holder.money(math.onlineSpent), pal.red)
            }
            SectionCard(pal, "This month", monthLabel(holder.month)) {
                RowLine(pal, "Income", holder.money(math.income), pal.green)
                RowLine(pal, "Spent (without subscriptions)", holder.money(math.spentOther), pal.red)
                RowLine(pal, "Subscriptions", holder.money(math.subsLine), pal.red)
                if (math.billsUnpaid > 0) RowLine(pal, "Bills still to pay", holder.money(math.billsUnpaid), pal.red)
                if (math.messAdvanceOut > 0) RowLine(pal, "Mess", holder.money(math.messAdvanceOut), pal.red)
                RowLine(pal, "Left", holder.money(math.remaining), bold = true)
                if (holder.st.income > 0 && math.remaining < holder.st.income * 0.1) {
                    Text(
                        "Careful: very little is left for the rest of the month.",
                        color = pal.red, fontWeight = FontWeight.SemiBold, fontSize = 13.sp
                    )
                }
            }
            // One-tap category tiles
            SectionCard(pal, "Quick add", "Tap a category and write the amount") {
                val cats = state.categories.take(8)
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    cats.chunked(4).forEach { rowCats ->
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            rowCats.forEach { cat ->
                                Box(
                                    Modifier.weight(1f).clip(RoundedCornerShape(12.dp))
                                        .background(pal.surfaceAlt)
                                        .border(1.dp, pal.border, RoundedCornerShape(12.dp))
                                        .clickable { addEntry() }
                                        .padding(vertical = 10.dp)
                                ) {
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Icon(
                                            categoryIcon(cat.name, cat.icon),
                                            contentDescription = cat.name,
                                            tint = parseColour(cat.color), modifier = Modifier.size(24.dp)
                                        )
                                        Text(cat.name, color = pal.text, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                                    }
                                }
                            }
                            repeat(4 - rowCats.size) { Spacer(Modifier.weight(1f)) }
                        }
                    }
                }
            }
            val recent = state.transactions.sortedByDescending { it.date }.take(6)
            SectionCard(pal, "Recent entries") {
                if (recent.isEmpty()) {
                    EmptyNote(pal, "Nothing yet. Tap the + button and add your first entry.")
                } else {
                    recent.forEach { tx -> EntryRow(holder, tx, onEdit = { go(Screen.Entries) }) }
                    TextButton(onClick = { go(Screen.Entries) }) { Text("See all entries") }
                }
            }
            Spacer(Modifier.height(80.dp))
        }
    }
}

@Composable
fun EntryRow(holder: AppHolder, tx: Tx, onEdit: () -> Unit) {
    val pal = holder.pal
    Row(
        Modifier.fillMaxWidth().clickable { onEdit() }.padding(vertical = 7.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        BrandMark(tx.title.ifEmpty { tx.category }, size = 40.dp, pal = pal)
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f)) {
            Text(tx.title.ifEmpty { tx.category }, color = pal.text, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
            Text(
                "${fmtDate(tx.date)} · ${tx.category} · ${payMode(tx.account)} · ${tx.account}",
                color = pal.dim, fontSize = 12.sp
            )
        }
        val colour = when (tx.type) {
            "income" -> pal.green
            "transfer" -> pal.accent
            else -> pal.red
        }
        val prefix = when (tx.type) { "income" -> "+"; "transfer" -> ""; else -> "-" }
        Text(
            "$prefix${moneyText(accountCurrency(holder.st, tx.account), tx.amount)}",
            color = colour, fontWeight = FontWeight.Bold, fontSize = 15.sp
        )
    }
}

@Composable
fun EntriesScreen(holder: AppHolder, editTx: (Tx?) -> Unit) {
    val pal = holder.pal
    var query by remember { mutableStateOf("") }
    var modeFilter by remember { mutableStateOf("All") }
    var typeFilter by remember { mutableStateOf("All") }
    var confirmDelete by remember { mutableStateOf<Tx?>(null) }

    val all = holder.state.transactions.sortedWith(
        compareByDescending<Tx> { it.date }.thenByDescending { it.id }
    )
    val filtered = all.filter { tx ->
        (query.isEmpty() || tx.title.contains(query, true) ||
            tx.category.contains(query, true) || tx.note.contains(query, true)) &&
            (modeFilter == "All" || payMode(tx.account) == modeFilter) &&
            (typeFilter == "All" || tx.type == typeFilter.lowercase())
    }
    val totalOut = filtered.filter { it.type == "expense" }.sumOf { it.amount }
    val totalIn = filtered.filter { it.type == "income" }.sumOf { it.amount }

    Column(Modifier.fillMaxWidth()) {
        ScreenTitle(pal, "Entries", "${filtered.size} shown · out ${holder.money(totalOut)} · in ${holder.money(totalIn)}")
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            label = { Text("Search entries") }, singleLine = true,
            modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp)
        )
        Spacer(Modifier.height(8.dp))
        Row(
            Modifier.padding(horizontal = 14.dp).horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            ChipRow(pal, listOf("All", "Cash", "Online"), modeFilter) { modeFilter = it }
            ChipRow(pal, listOf("All", "Expense", "Income", "Transfer"), typeFilter) { typeFilter = it }
        }
        Spacer(Modifier.height(6.dp))
        if (filtered.isEmpty()) {
            SectionCard(pal, "No entries") {
                EmptyNote(pal, "Nothing matches. Add an entry with the + button.")
            }
        } else {
            LazyColumn(Modifier.fillMaxWidth()) {
                items(filtered, key = { it.id }) { tx ->
                    Row(
                        Modifier.fillMaxWidth().padding(horizontal = 14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(Modifier.weight(1f)) {
                            EntryRow(holder, tx, onEdit = { editTx(tx) })
                        }
                        IconButton(onClick = { confirmDelete = tx }) {
                            Icon(Icons.Filled.Delete, contentDescription = "Delete entry", tint = pal.red)
                        }
                    }
                }
                item { Spacer(Modifier.height(80.dp)) }
            }
        }
    }

    confirmDelete?.let { tx ->
        ConfirmDialog(
            "Delete this entry?",
            "${tx.title} · ${holder.money(tx.amount)} · ${fmtDate(tx.date)}",
            onConfirm = {
                holder.state.transactions.removeAll { it.id == tx.id }
                holder.save("Deleted entry ${tx.title}")
                confirmDelete = null
            },
            onDismiss = { confirmDelete = null }
        )
    }
}

@Composable
fun EntryEditorDialog(holder: AppHolder, existing: Tx?, onDone: () -> Unit) {
    val pal = holder.pal
    val st = holder.st
    var type by remember { mutableStateOf(existing?.type ?: "expense") }
    var title by remember { mutableStateOf(existing?.title ?: "") }
    var amount by remember { mutableStateOf(existing?.let { trimNum(it.amount) } ?: "") }
    var date by remember { mutableStateOf(existing?.date ?: todayISO()) }
    var category by remember { mutableStateOf(existing?.category ?: "Other") }
    var account by remember { mutableStateOf(existing?.account ?: st.accounts.firstOrNull() ?: "Cash") }
    var toAccount by remember { mutableStateOf(existing?.toAccount ?: st.accounts.getOrNull(1) ?: "Cash") }
    var note by remember { mutableStateOf(existing?.note ?: "") }
    var tags by remember { mutableStateOf(existing?.tags ?: "") }
    var recurring by remember { mutableStateOf(existing?.recurring ?: false) }
    var error by remember { mutableStateOf("") }
    var duplicateWarn by remember { mutableStateOf(false) }

    fun doSave() {
        val amt = amount.toDoubleOrNull() ?: 0.0
        if (amt <= 0) { error = "Write an amount bigger than zero."; return }
        if (title.isBlank()) { error = "Write what this was for."; return }
        if (!Regex("""\d{4}-\d{2}-\d{2}""").matches(date)) { error = "Date must look like 2026-12-31."; return }
        val isDuplicate = holder.state.transactions.any {
            it.id != existing?.id && it.type == type &&
                it.title.equals(title.trim(), true) && it.amount == amt &&
                it.date == date && it.account == account
        }
        if (isDuplicate && !duplicateWarn) {
            duplicateWarn = true
            error = "This looks like an entry you already have. Tap Save again if it is really a second one."
            return
        }
        if (existing != null) {
            existing.type = type; existing.title = title.trim(); existing.amount = amt
            existing.date = date; existing.category = category; existing.account = account
            existing.toAccount = toAccount; existing.note = note.trim()
            existing.tags = tags.trim(); existing.recurring = recurring
            holder.save("Edited entry ${existing.title}")
        } else {
            holder.state.transactions.add(
                Tx(uid(), type, title.trim(), amt, date, category, account,
                    toAccount, note.trim(), tags.trim(), recurring)
            )
            holder.save("Added $type ${title.trim()} ${holder.money(amt)}")
        }
        onDone()
    }

    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDone,
        title = { Text(if (existing == null) "Add entry" else "Edit entry") },
        text = {
            Column(
                Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.width(320.dp)) {
                    ChipRow(pal, listOf("expense", "income", "transfer"), type) { type = it }
                    TextFieldPlain("What was it?", title, { title = it })
                    MoneyField(pal, "Amount (${st.currency})", amount, { amount = it })
                    TextFieldPlain("Date (yyyy-mm-dd)", date, { date = it })
                    if (type != "transfer") {
                        PickField(
                            "Category", category,
                            holder.state.categories.map { it.name }.ifEmpty { listOf("Other") },
                            { category = it }
                        )
                    }
                    CashOnlineToggle(pal, payMode(account)) { mode ->
                        account = if (mode == "Cash") "Cash"
                        else st.accounts.firstOrNull { !isCashAccount(it) } ?: "Cash"
                    }
                    PickField(
                        if (type == "transfer") "From account" else "Account",
                        account, st.accounts, { account = it }
                    )
                    if (type == "transfer") {
                        PickField("To account", toAccount, st.accounts, { toAccount = it })
                    }
                    TextFieldPlain("Note (optional)", note, { note = it })
                    TextFieldPlain("Tags (optional)", tags, { tags = it })
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(checked = recurring, onCheckedChange = { recurring = it })
                        Text("Repeats every month", color = pal.text)
                    }
                    if (error.isNotEmpty()) {
                        Text(error, color = pal.red, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                    }
                }
            }
        },
        confirmButton = { PrimaryButton(pal, "Save") { doSave() } },
        dismissButton = { TextButton(onClick = onDone) { Text("Cancel") } }
    )
}

fun trimNum(v: Double): String =
    if (v % 1.0 == 0.0) v.toLong().toString() else v.toString()

@Composable
fun BudgetsScreen(holder: AppHolder) {
    val pal = holder.pal
    val math = MonthMath(holder.state, holder.month)
    var editing by remember { mutableStateOf<Category?>(null) }
    var adding by remember { mutableStateOf(false) }
    var confirmDelete by remember { mutableStateOf<Category?>(null) }

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Budgets", "Envelope limits for ${monthLabel(holder.month)}")
            MonthPicker(holder)
            val totalLimit = holder.state.categories.sumOf { it.limit }
            val totalSpent = holder.state.categories.sumOf { math.catSpent(it.name) }
            SectionCard(pal, "All envelopes") {
                RowLine(pal, "Total limit", holder.money(totalLimit), bold = true)
                RowLine(pal, "Spent so far", holder.money(totalSpent), pal.red, bold = true)
                BudgetBar(pal, totalSpent, totalLimit)
            }
        }
        items(holder.state.categories, key = { it.id }) { cat ->
            val spent = math.catSpent(cat.name)
            SectionCard(pal, cat.name) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        categoryIcon(cat.name, cat.icon), contentDescription = cat.name,
                        tint = parseColour(cat.color), modifier = Modifier.size(26.dp)
                    )
                    Spacer(Modifier.width(10.dp))
                    Column(Modifier.weight(1f)) {
                        Text(
                            "${holder.money(spent)} spent" +
                                if (cat.limit > 0) " of ${holder.money(cat.limit)}" else " · no limit set",
                            color = pal.text, fontWeight = FontWeight.SemiBold
                        )
                        if (cat.limit > 0) {
                            val pct = (spent / cat.limit * 100).toInt()
                            Text(
                                "$pct% used" + if (spent > cat.limit)
                                    " · over by ${holder.money(spent - cat.limit)}"
                                else " · ${holder.money(cat.limit - spent)} left",
                                color = if (spent > cat.limit) pal.red else pal.dim, fontSize = 13.sp
                            )
                        }
                    }
                    IconButton(onClick = { editing = cat }) {
                        Icon(Icons.Filled.Edit, contentDescription = "Edit category", tint = pal.accent)
                    }
                    IconButton(onClick = { confirmDelete = cat }) {
                        Icon(Icons.Filled.Delete, contentDescription = "Delete category", tint = pal.red)
                    }
                }
                Spacer(Modifier.height(6.dp))
                BudgetBar(pal, spent, cat.limit)
            }
        }
        item {
            Box(Modifier.fillMaxWidth().padding(14.dp)) {
                PrimaryButton(pal, "Add category", { adding = true }, Modifier.fillMaxWidth())
            }
            Spacer(Modifier.height(80.dp))
        }
    }

    if (adding || editing != null) {
        CategoryEditorDialog(holder, editing) { adding = false; editing = null }
    }
    confirmDelete?.let { cat ->
        ConfirmDialog(
            "Delete category?",
            "${cat.name} will be removed. Entries keep their category name.",
            onConfirm = {
                holder.state.categories.removeAll { it.id == cat.id }
                holder.save("Deleted category ${cat.name}")
                confirmDelete = null
            },
            onDismiss = { confirmDelete = null }
        )
    }
}

@Composable
fun CategoryEditorDialog(holder: AppHolder, existing: Category?, onDone: () -> Unit) {
    val pal = holder.pal
    var name by remember { mutableStateOf(existing?.name ?: "") }
    var limit by remember { mutableStateOf(existing?.let { trimNum(it.limit) } ?: "") }
    var colour by remember { mutableStateOf(existing?.color ?: "#12805c") }
    var iconKey by remember { mutableStateOf(existing?.icon ?: "") }
    val colourChoices = listOf(
        "#12805c", "#0b5ed7", "#9a6700", "#b01e12", "#0e7490",
        "#5b6b82", "#7a1f2b", "#c2510a", "#08663f", "#0847b4"
    )
    val iconChoices = listOf(
        "Food", "Transport", "Bills", "Shopping", "Gym", "Chai", "Mess",
        "Laundry", "Fuel", "Phone", "Internet", "Books", "Health", "Rent",
        "Flight", "Movie", "Subscriptions", "Other"
    )
    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDone,
        title = { Text(if (existing == null) "Add category" else "Edit category") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                TextFieldPlain("Name", name, { name = it })
                MoneyField(pal, "Monthly limit (0 = no limit)", limit, { limit = it })
                Text("Colour", color = pal.text, fontWeight = FontWeight.SemiBold)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    colourChoices.forEach { c ->
                        Box(
                            Modifier.size(30.dp).clip(RoundedCornerShape(8.dp))
                                .background(parseColour(c))
                                .border(
                                    if (colour == c) 3.dp else 1.dp,
                                    if (colour == c) pal.text else pal.border,
                                    RoundedCornerShape(8.dp)
                                )
                                .clickable { colour = c }
                        )
                    }
                }
                Text("Icon", color = pal.text, fontWeight = FontWeight.SemiBold)
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    iconChoices.chunked(6).forEach { rowIcons ->
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            rowIcons.forEach { key ->
                                Box(
                                    Modifier.size(42.dp).clip(RoundedCornerShape(10.dp))
                                        .background(if (iconKey == key) pal.accent else pal.surfaceAlt)
                                        .border(1.dp, pal.border, RoundedCornerShape(10.dp))
                                        .clickable { iconKey = key },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        categoryIcon(key), contentDescription = key,
                                        tint = if (iconKey == key) pal.onAccent else pal.text
                                    )
                                }
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            PrimaryButton(pal, "Save") {
                if (name.isBlank()) return@PrimaryButton
                val lim = limit.toDoubleOrNull() ?: 0.0
                if (existing != null) {
                    existing.name = name.trim(); existing.limit = lim
                    existing.color = colour; existing.icon = iconKey
                    holder.save("Edited category ${existing.name}")
                } else {
                    holder.state.categories.add(Category(uid(), name.trim(), lim, colour, iconKey))
                    holder.save("Added category ${name.trim()}")
                }
                onDone()
            }
        },
        dismissButton = { TextButton(onClick = onDone) { Text("Cancel") } }
    )
}
