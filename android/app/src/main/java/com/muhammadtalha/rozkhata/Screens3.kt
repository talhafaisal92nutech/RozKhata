package com.muhammadtalha.rozkhata

/* RozKhata — Roz ka hisaab, saaf nazar.
   © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
   Udhaar ledger, goals, split calculator, mess and laundry. */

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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun UdhaarScreen(holder: AppHolder) {
    val pal = holder.pal
    var query by remember { mutableStateOf("") }
    var adding by remember { mutableStateOf(false) }
    var repayFor by remember { mutableStateOf<Loan?>(null) }
    var confirmDelete by remember { mutableStateOf<Loan?>(null) }

    val loans = holder.state.loans
        .filter { query.isEmpty() || it.person.contains(query, true) }
        .sortedWith(compareBy<Loan> { loanSettled(it) }.thenByDescending { it.date })
    val lene = holder.state.loans.filter { it.direction == "lent" }.sumOf { loanOutstanding(it) }
    val dene = holder.state.loans.filter { it.direction == "borrowed" }.sumOf { loanOutstanding(it) }

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Udhaar", "Who owes you, and who you owe")
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 14.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Box(
                    Modifier.weight(1f).clip(RoundedCornerShape(12.dp)).background(pal.surface)
                        .border(1.dp, pal.border, RoundedCornerShape(12.dp)).padding(12.dp)
                ) {
                    Column {
                        Text("You will get", color = pal.dim, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        Text(holder.money(lene), color = pal.green, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
                    }
                }
                Box(
                    Modifier.weight(1f).clip(RoundedCornerShape(12.dp)).background(pal.surface)
                        .border(1.dp, pal.border, RoundedCornerShape(12.dp)).padding(12.dp)
                ) {
                    Column {
                        Text("You will give", color = pal.dim, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        Text(holder.money(dene), color = pal.red, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
                    }
                }
            }
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(
                value = query, onValueChange = { query = it },
                label = { Text("Search by person") }, singleLine = true,
                modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp)
            )
            if (loans.isEmpty()) {
                SectionCard(pal, "No udhaar yet") {
                    EmptyNote(pal, "Add money you gave to someone, or money you took. Partial repayments are tracked until the baqi reaches zero.")
                }
            }
        }
        items(loans, key = { it.id }) { loan ->
            val baqi = loanOutstanding(loan)
            val settled = loanSettled(loan)
            SectionCard(pal, loan.person) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    BrandMark(loan.person, size = 40.dp, pal = pal)
                    Spacer(Modifier.width(10.dp))
                    Column(Modifier.weight(1f)) {
                        Text(
                            if (loan.direction == "lent") "You gave ${holder.money(loan.amount)}"
                            else "You took ${holder.money(loan.amount)}",
                            color = pal.text, fontWeight = FontWeight.SemiBold
                        )
                        Text(
                            "${fmtDate(loan.date)} · ${payMode(loan.account)} · ${loan.account}" +
                                if (loan.due.isNotEmpty()) " · due ${fmtDate(loan.due)}" else "",
                            color = if (!settled && loan.due.isNotEmpty() && loan.due < todayISO()) pal.red else pal.dim,
                            fontSize = 13.sp
                        )
                        if (loan.note.isNotEmpty()) Text(loan.note, color = pal.dim, fontSize = 13.sp)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text(
                            if (settled) "Settled" else holder.money(baqi),
                            color = when {
                                settled -> pal.green
                                loan.direction == "lent" -> pal.green
                                else -> pal.red
                            },
                            fontWeight = FontWeight.ExtraBold, fontSize = 16.sp
                        )
                        if (!settled) Text("baqi", color = pal.dim, fontSize = 11.sp)
                    }
                }
                if (loan.repayments.isNotEmpty()) {
                    Spacer(Modifier.height(6.dp))
                    var running = loan.amount
                    loan.repayments.sortedBy { it.date }.forEach { r ->
                        running -= r.amount
                        RowLine(
                            pal,
                            "Repaid ${fmtDate(r.date)} · ${payMode(r.account)}",
                            "-${holder.money(r.amount)}  ·  baqi ${holder.money(maxOf(0.0, running))}"
                        )
                    }
                }
                Row {
                    if (!settled) {
                        TextButton(onClick = { repayFor = loan }) { Text("Add repayment") }
                    }
                    TextButton(onClick = { confirmDelete = loan }) {
                        Text("Delete", color = pal.red)
                    }
                }
            }
        }
        item {
            Box(Modifier.fillMaxWidth().padding(14.dp)) {
                PrimaryButton(pal, "Add udhaar", { adding = true }, Modifier.fillMaxWidth())
            }
            Spacer(Modifier.height(80.dp))
        }
    }

    if (adding) LoanEditorDialog(holder) { adding = false }
    repayFor?.let { loan -> RepaymentDialog(holder, loan) { repayFor = null } }
    confirmDelete?.let { loan ->
        ConfirmDialog(
            "Delete udhaar?", "${loan.person} · ${holder.money(loan.amount)}",
            onConfirm = {
                holder.state.loans.removeAll { it.id == loan.id }
                holder.save("Deleted udhaar ${loan.person}")
                confirmDelete = null
            },
            onDismiss = { confirmDelete = null }
        )
    }
}

@Composable
fun LoanEditorDialog(holder: AppHolder, onDone: () -> Unit) {
    val pal = holder.pal
    var person by remember { mutableStateOf("") }
    var amount by remember { mutableStateOf("") }
    var direction by remember { mutableStateOf("lent") }
    var date by remember { mutableStateOf(todayISO()) }
    var due by remember { mutableStateOf("") }
    var account by remember { mutableStateOf(holder.st.accounts.firstOrNull() ?: "Cash") }
    var note by remember { mutableStateOf("") }

    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDone,
        title = { Text("Add udhaar") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                ChipRow(pal, listOf("lent", "borrowed"), direction) { direction = it }
                Text(
                    if (direction == "lent") "Money you gave. You will get it back."
                    else "Money you took. You will give it back.",
                    color = pal.dim, fontSize = 13.sp
                )
                TextFieldPlain("Person name", person, { person = it })
                MoneyField(pal, "Amount", amount, { amount = it })
                TextFieldPlain("Date (yyyy-mm-dd)", date, { date = it })
                TextFieldPlain("Due date, if any (yyyy-mm-dd)", due, { due = it })
                CashOnlineToggle(pal, payMode(account)) { mode ->
                    account = if (mode == "Cash") "Cash"
                    else holder.st.accounts.firstOrNull { !isCashAccount(it) } ?: "Cash"
                }
                PickField("Account", account, holder.st.accounts, { account = it })
                TextFieldPlain("Reason (optional)", note, { note = it })
            }
        },
        confirmButton = {
            PrimaryButton(pal, "Save") {
                val amt = amount.toDoubleOrNull() ?: 0.0
                if (person.isBlank() || amt <= 0) return@PrimaryButton
                holder.state.loans.add(
                    Loan(uid(), person.trim(), amt, direction, date, due.trim(),
                        false, note.trim(), account)
                )
                holder.save("Added udhaar ${person.trim()} ${holder.money(amt)}")
                onDone()
            }
        },
        dismissButton = { TextButton(onClick = onDone) { Text("Cancel") } }
    )
}

@Composable
fun RepaymentDialog(holder: AppHolder, loan: Loan, onDone: () -> Unit) {
    val pal = holder.pal
    var amount by remember { mutableStateOf("") }
    var date by remember { mutableStateOf(todayISO()) }
    var account by remember { mutableStateOf(loan.account) }
    var note by remember { mutableStateOf("") }

    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDone,
        title = { Text("Repayment — ${loan.person}") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Baqi right now: ${holder.money(loanOutstanding(loan))}",
                    color = pal.text, fontWeight = FontWeight.SemiBold)
                MoneyField(pal, "Amount repaid", amount, { amount = it })
                TextFieldPlain("Date (yyyy-mm-dd)", date, { date = it })
                CashOnlineToggle(pal, payMode(account)) { mode ->
                    account = if (mode == "Cash") "Cash"
                    else holder.st.accounts.firstOrNull { !isCashAccount(it) } ?: "Cash"
                }
                PickField("Account", account, holder.st.accounts, { account = it })
                TextFieldPlain("Note (optional)", note, { note = it })
            }
        },
        confirmButton = {
            PrimaryButton(pal, "Save") {
                val amt = amount.toDoubleOrNull() ?: 0.0
                if (amt <= 0) return@PrimaryButton
                loan.repayments.add(Repayment(uid(), amt, date, account, note.trim()))
                if (loanOutstanding(loan) <= 0.0) loan.settled = true
                holder.save("Repayment ${loan.person} ${holder.money(amt)}")
                onDone()
            }
        },
        dismissButton = { TextButton(onClick = onDone) { Text("Cancel") } }
    )
}

@Composable
fun GoalsScreen(holder: AppHolder) {
    val pal = holder.pal
    var adding by remember { mutableStateOf(false) }
    var confirmDelete by remember { mutableStateOf<Goal?>(null) }
    var addMoneyFor by remember { mutableStateOf<Goal?>(null) }

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Savings goals", "Save a little every month")
            if (holder.state.goals.isEmpty()) {
                SectionCard(pal, "No goals yet") {
                    EmptyNote(pal, "A phone, a course, an emergency fund. Name it and watch it fill.")
                }
            }
        }
        items(holder.state.goals, key = { it.id }) { goal ->
            val pct = if (goal.target > 0) (goal.saved / goal.target * 100).toInt() else 0
            SectionCard(pal, goal.name) {
                RowLine(
                    pal,
                    "${holder.money(goal.saved)} of ${holder.money(goal.target)}",
                    "$pct%", bold = true
                )
                BudgetBar(pal, goal.saved, goal.target)
                if (goal.deadline.isNotEmpty()) {
                    Text("By ${fmtDate(goal.deadline)}", color = pal.dim, fontSize = 13.sp)
                }
                if (goal.saved >= goal.target && goal.target > 0) {
                    Text("Goal reached. Well done.", color = pal.green, fontWeight = FontWeight.Bold)
                }
                Row {
                    TextButton(onClick = { addMoneyFor = goal }) { Text("Add money") }
                    TextButton(onClick = { confirmDelete = goal }) { Text("Delete", color = pal.red) }
                }
            }
        }
        item {
            Box(Modifier.fillMaxWidth().padding(14.dp)) {
                PrimaryButton(pal, "Add goal", { adding = true }, Modifier.fillMaxWidth())
            }
            Spacer(Modifier.height(80.dp))
        }
    }

    if (adding) GoalEditorDialog(holder) { adding = false }
    addMoneyFor?.let { goal -> GoalMoneyDialog(holder, goal) { addMoneyFor = null } }
    confirmDelete?.let { goal ->
        ConfirmDialog(
            "Delete goal?", goal.name,
            onConfirm = {
                holder.state.goals.removeAll { it.id == goal.id }
                holder.save("Deleted goal ${goal.name}")
                confirmDelete = null
            },
            onDismiss = { confirmDelete = null }
        )
    }
}

@Composable
fun GoalEditorDialog(holder: AppHolder, onDone: () -> Unit) {
    val pal = holder.pal
    var name by remember { mutableStateOf("") }
    var target by remember { mutableStateOf("") }
    var saved by remember { mutableStateOf("") }
    var deadline by remember { mutableStateOf("") }
    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDone,
        title = { Text("Add goal") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                TextFieldPlain("Goal name", name, { name = it })
                MoneyField(pal, "Target amount", target, { target = it })
                MoneyField(pal, "Already saved", saved, { saved = it })
                TextFieldPlain("Deadline, if any (yyyy-mm-dd)", deadline, { deadline = it })
            }
        },
        confirmButton = {
            PrimaryButton(pal, "Save") {
                if (name.isBlank()) return@PrimaryButton
                holder.state.goals.add(
                    Goal(uid(), name.trim(), target.toDoubleOrNull() ?: 0.0,
                        saved.toDoubleOrNull() ?: 0.0, deadline.trim())
                )
                holder.save("Added goal ${name.trim()}")
                onDone()
            }
        },
        dismissButton = { TextButton(onClick = onDone) { Text("Cancel") } }
    )
}

@Composable
fun GoalMoneyDialog(holder: AppHolder, goal: Goal, onDone: () -> Unit) {
    val pal = holder.pal
    var amount by remember { mutableStateOf("") }
    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDone,
        title = { Text("Add money — ${goal.name}") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Saved so far: ${holder.money(goal.saved)}", color = pal.text)
                MoneyField(pal, "Amount to add", amount, { amount = it })
            }
        },
        confirmButton = {
            PrimaryButton(pal, "Save") {
                val amt = amount.toDoubleOrNull() ?: 0.0
                if (amt == 0.0) return@PrimaryButton
                goal.saved += amt
                holder.save("Goal ${goal.name} +${holder.money(amt)}")
                onDone()
            }
        },
        dismissButton = { TextButton(onClick = onDone) { Text("Cancel") } }
    )
}

@Composable
fun ToolsScreen(holder: AppHolder) {
    val pal = holder.pal
    var bill by remember { mutableStateOf("") }
    var people by remember { mutableStateOf("2") }
    var tipPct by remember { mutableStateOf("0") }
    val total = bill.toDoubleOrNull() ?: 0.0
    val n = (people.toIntOrNull() ?: 1).coerceAtLeast(1)
    val tip = total * (tipPct.toDoubleOrNull() ?: 0.0) / 100
    val perPerson = (total + tip) / n

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Tools", "Small helpers for daily hisaab")
            SectionCard(pal, "Split a bill", "Dinner with friends, divided fairly") {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    MoneyField(pal, "Total bill", bill, { bill = it })
                    TextFieldPlain("How many people?", people, {
                        people = it.filter { c -> c.isDigit() }.take(3)
                    })
                    MoneyField(pal, "Tip percent (0 if none)", tipPct, { tipPct = it })
                    if (total > 0) {
                        RowLine(pal, "Tip", holder.money(tip))
                        RowLine(pal, "Total with tip", holder.money(total + tip), bold = true)
                        RowLine(pal, "Each person pays", holder.money(perPerson), pal.green, bold = true)
                    }
                }
            }
            SectionCard(pal, "Daily limit check", "From your settings") {
                val math = MonthMath(holder.state, holder.month)
                RowLine(pal, "Daily limit", holder.money(holder.st.dailyLimit))
                RowLine(pal, "Safe to spend today", holder.money(maxOf(0.0, math.safeToday)), bold = true)
                RowLine(pal, "Days left this month", math.daysLeft.toString())
                RowLine(pal, "Balance left", holder.money(math.remaining), bold = true)
            }
            Spacer(Modifier.height(80.dp))
        }
    }
}

@Composable
fun MessScreen(holder: AppHolder) {
    val pal = holder.pal
    var addingMeal by remember { mutableStateOf(false) }
    var editingMonth by remember { mutableStateOf(false) }
    val math = MonthMath(holder.state, holder.month)
    val meals = holder.state.messMeals
        .filter { monthOf(it.date) == holder.month }
        .sortedByDescending { it.date }
    val record = math.messRecord

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Mess tracker", "Hostel food, month by month")
            MonthPicker(holder)
            SectionCard(pal, monthLabel(holder.month)) {
                RowLine(pal, "Meals logged", meals.size.toString())
                RowLine(pal, "Mess total", holder.money(math.messTotal), bold = true)
                RowLine(pal, "Advance paid", holder.money(math.messAdvance), pal.green)
                RowLine(pal, "Still to pay", holder.money(math.messDue), pal.red, bold = true)
                if (record?.paid == true) {
                    Text("This month is marked paid.", color = pal.green, fontWeight = FontWeight.Bold)
                }
                Row {
                    TextButton(onClick = { editingMonth = true }) { Text("Set advance / total") }
                    if (record != null && !record.paid && math.messDue > 0) {
                        TextButton(onClick = {
                            // Atomic: payment entry and paid flag together,
                            // so the mess amount counts exactly once.
                            holder.state.transactions.add(
                                Tx(uid(), "expense", "Mess ${monthLabel(holder.month)}",
                                    math.messDue, todayISO(), "Mess",
                                    record.advanceAccount, note = "Mess balance paid")
                            )
                            record.paid = true
                            holder.save("Paid mess balance ${holder.money(math.messDue)}")
                        }) { Text("Mark payable as paid") }
                    }
                }
            }
            if (meals.isEmpty()) {
                SectionCard(pal, "No meals logged") {
                    EmptyNote(pal, "Add breakfast, lunch and dinner as you eat, or set the month total directly.")
                }
            }
        }
        items(meals, key = { it.id }) { meal ->
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(Modifier.weight(1f)) {
                    Text(meal.type, color = pal.text, fontWeight = FontWeight.SemiBold)
                    Text(fmtDate(meal.date) + if (meal.note.isNotEmpty()) " · ${meal.note}" else "",
                        color = pal.dim, fontSize = 12.sp)
                }
                Text(holder.money(meal.price), color = pal.red, fontWeight = FontWeight.Bold)
                IconButton(onClick = {
                    holder.state.messMeals.removeAll { it.id == meal.id }
                    holder.save("Deleted mess meal")
                }) {
                    Icon(Icons.Filled.Delete, contentDescription = "Delete meal", tint = pal.red)
                }
            }
        }
        item {
            Box(Modifier.fillMaxWidth().padding(14.dp)) {
                PrimaryButton(pal, "Add meal", { addingMeal = true }, Modifier.fillMaxWidth())
            }
            Spacer(Modifier.height(80.dp))
        }
    }

    if (addingMeal) MealEditorDialog(holder) { addingMeal = false }
    if (editingMonth) MessMonthDialog(holder) { editingMonth = false }
}

@Composable
fun MealEditorDialog(holder: AppHolder, onDone: () -> Unit) {
    val pal = holder.pal
    var type by remember { mutableStateOf("Dinner") }
    var price by remember { mutableStateOf("") }
    var date by remember { mutableStateOf(todayISO()) }
    var note by remember { mutableStateOf("") }
    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDone,
        title = { Text("Add meal") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                ChipRow(pal, listOf("Breakfast", "Lunch", "Dinner"), type) { type = it }
                MoneyField(pal, "Price", price, { price = it })
                TextFieldPlain("Date (yyyy-mm-dd)", date, { date = it })
                TextFieldPlain("Note (optional)", note, { note = it })
            }
        },
        confirmButton = {
            PrimaryButton(pal, "Save") {
                val p = price.toDoubleOrNull() ?: 0.0
                if (p <= 0) return@PrimaryButton
                holder.state.messMeals.add(Meal(uid(), date, type, p, note.trim()))
                holder.save("Mess $type ${holder.money(p)}")
                onDone()
            }
        },
        dismissButton = { TextButton(onClick = onDone) { Text("Cancel") } }
    )
}

@Composable
fun MessMonthDialog(holder: AppHolder, onDone: () -> Unit) {
    val pal = holder.pal
    val existing = holder.state.messMonths.find { it.month == holder.month }
    var total by remember { mutableStateOf(existing?.let { trimNum(it.total) } ?: "") }
    var advance by remember { mutableStateOf(existing?.let { trimNum(it.advance) } ?: "") }
    var account by remember { mutableStateOf(existing?.advanceAccount ?: "Cash") }
    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDone,
        title = { Text("Mess — ${monthLabel(holder.month)}") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                MoneyField(pal, "Month total (if known)", total, { total = it })
                MoneyField(pal, "Advance already paid", advance, { advance = it })
                CashOnlineToggle(pal, payMode(account)) { mode ->
                    account = if (mode == "Cash") "Cash"
                    else holder.st.accounts.firstOrNull { !isCashAccount(it) } ?: "Cash"
                }
                PickField("Advance paid from", account, holder.st.accounts, { account = it })
            }
        },
        confirmButton = {
            PrimaryButton(pal, "Save") {
                val t = total.toDoubleOrNull() ?: 0.0
                val a = advance.toDoubleOrNull() ?: 0.0
                if (existing != null) {
                    existing.total = t; existing.advance = a; existing.advanceAccount = account
                } else {
                    holder.state.messMonths.add(
                        MessMonth(uid(), holder.month, t, 0, a, account)
                    )
                }
                holder.save("Mess month updated")
                onDone()
            }
        },
        dismissButton = { TextButton(onClick = onDone) { Text("Cancel") } }
    )
}

@Composable
fun LaundryScreen(holder: AppHolder) {
    val pal = holder.pal
    var adding by remember { mutableStateOf(false) }
    val entries = holder.state.laundry
        .filter { monthOf(it.date) == holder.month }
        .sortedByDescending { it.date }
    val total = entries.sumOf { it.pieces * it.rate }
    val pieces = entries.sumOf { it.pieces }

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Laundry", "Per-piece washing log")
            MonthPicker(holder)
            SectionCard(pal, monthLabel(holder.month)) {
                RowLine(pal, "Pieces washed", pieces.toString())
                RowLine(pal, "Total", holder.money(total), pal.red, bold = true)
                if (holder.st.laundryEstimate > 0) {
                    RowLine(pal, "Monthly estimate", holder.money(holder.st.laundryEstimate))
                    BudgetBar(pal, total, holder.st.laundryEstimate)
                }
            }
            if (entries.isEmpty()) {
                SectionCard(pal, "No washes logged") {
                    EmptyNote(pal, "Every wash also goes into your entries, so the hisaab stays one place.")
                }
            }
        }
        items(entries, key = { it.id }) { entry ->
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(Modifier.weight(1f)) {
                    Text("${entry.pieces} pieces × ${holder.money(entry.rate)}",
                        color = pal.text, fontWeight = FontWeight.SemiBold)
                    Text(fmtDate(entry.date) + if (entry.note.isNotEmpty()) " · ${entry.note}" else "",
                        color = pal.dim, fontSize = 12.sp)
                }
                Text(holder.money(entry.pieces * entry.rate), color = pal.red, fontWeight = FontWeight.Bold)
                IconButton(onClick = {
                    holder.state.laundry.removeAll { it.id == entry.id }
                    if (entry.txId.isNotEmpty()) {
                        holder.state.transactions.removeAll { it.id == entry.txId }
                    }
                    holder.save("Deleted laundry entry")
                }) {
                    Icon(Icons.Filled.Delete, contentDescription = "Delete wash", tint = pal.red)
                }
            }
        }
        item {
            Box(Modifier.fillMaxWidth().padding(14.dp)) {
                PrimaryButton(pal, "Add wash", { adding = true }, Modifier.fillMaxWidth())
            }
            Spacer(Modifier.height(80.dp))
        }
    }

    if (adding) LaundryEditorDialog(holder) { adding = false }
}

@Composable
fun LaundryEditorDialog(holder: AppHolder, onDone: () -> Unit) {
    val pal = holder.pal
    var pieces by remember { mutableStateOf("") }
    var rate by remember { mutableStateOf(trimNum(holder.st.laundryRate)) }
    var date by remember { mutableStateOf(todayISO()) }
    var account by remember { mutableStateOf("Cash") }
    val p = pieces.toIntOrNull() ?: 0
    val r = rate.toDoubleOrNull() ?: 0.0

    androidx.compose.material3.AlertDialog(
        onDismissRequest = onDone,
        title = { Text("Add wash") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                TextFieldPlain("How many pieces?", pieces, {
                    pieces = it.filter { c -> c.isDigit() }.take(3)
                })
                MoneyField(pal, "Rate per piece", rate, { rate = it })
                TextFieldPlain("Date (yyyy-mm-dd)", date, { date = it })
                CashOnlineToggle(pal, payMode(account)) { mode ->
                    account = if (mode == "Cash") "Cash"
                    else holder.st.accounts.firstOrNull { !isCashAccount(it) } ?: "Cash"
                }
                PickField("Paid from", account, holder.st.accounts, { account = it })
                if (p > 0 && r > 0) {
                    Text("Total: ${holder.money(p * r)}", color = pal.text, fontWeight = FontWeight.Bold)
                }
            }
        },
        confirmButton = {
            PrimaryButton(pal, "Save") {
                if (p <= 0 || r <= 0) return@PrimaryButton
                val tx = Tx(uid(), "expense", "Laundry $p pieces", p * r, date,
                    "Laundry", account)
                holder.state.transactions.add(tx)
                holder.state.laundry.add(LaundryEntry(uid(), date, p, r, "", tx.id))
                holder.st.laundryRate = r
                holder.save("Laundry $p pieces ${holder.money(p * r)}")
                onDone()
            }
        },
        dismissButton = { TextButton(onClick = onDone) { Text("Cancel") } }
    )
}
