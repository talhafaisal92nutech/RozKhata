package com.muhammadtalha.rozkhata

/* RozKhata — Roz ka hisaab, saaf nazar.
   © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
   Domain layer: typed models and pure money logic, separated from the
   UI. The JSON shape matches the desktop and web ledger exactly, so
   one ledger.json syncs across all of them. */

import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate
import java.time.YearMonth
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.max
import kotlin.math.min

data class Tx(
    val id: String, var type: String, var title: String, var amount: Double,
    var date: String, var category: String, var account: String,
    var toAccount: String = "", var note: String = "", var tags: String = "",
    var recurring: Boolean = false
)

data class Category(
    val id: String, var name: String, var limit: Double,
    var color: String, var icon: String = ""
)

data class Sub(
    val id: String, var name: String, var plan: String, var price: Double,
    var account: String, var renewalDay: Int? = null, var local: Boolean? = null,
    var active: Boolean = true, var brand: String = ""
)

data class Meal(val id: String, var date: String, var type: String, var price: Double, var note: String = "")

data class LaundryEntry(
    val id: String, var date: String, var pieces: Int, var rate: Double,
    var note: String = "", var txId: String = ""
)

data class MessMonth(
    val id: String, var month: String, var total: Double, var meals: Int,
    var advance: Double, var advanceAccount: String = "Cash",
    var note: String = "", var paid: Boolean = false
)

data class Bill(
    val id: String, var name: String, var amount: Double, var due: String,
    var account: String, var recurring: Boolean = false,
    var paid: Boolean = false, var note: String = ""
)

data class Goal(val id: String, var name: String, var target: Double, var saved: Double, var deadline: String = "")

data class Repayment(val id: String, var amount: Double, var date: String, var account: String, var note: String = "")

data class Loan(
    val id: String, var person: String, var amount: Double, var direction: String,
    var date: String, var due: String = "", var settled: Boolean = false,
    var note: String = "", var account: String = "Cash",
    var repayments: MutableList<Repayment> = mutableListOf()
)

fun loanRepaid(l: Loan): Double = l.repayments.sumOf { it.amount }
fun loanOutstanding(l: Loan): Double =
    if (l.settled && l.repayments.isEmpty()) 0.0 else max(0.0, l.amount - loanRepaid(l))
fun loanSettled(l: Loan): Boolean = loanOutstanding(l) <= 0.0

data class ThemeChoice(
    var header: String = "#0847b4", var bg: String = "#ecdfc4",
    var accent: String = "#0847b4", var green: String = "#08663f",
    var red: String = "#b01e12"
)

val THEME_PRESETS: List<Pair<String, ThemeChoice>> = listOf(
    "Blue Khata" to ThemeChoice(),
    "Green" to ThemeChoice("#08663f", "#e6efe2", "#08663f", "#08663f", "#b01e12"),
    "Maroon" to ThemeChoice("#7a1f2b", "#f3e7dd", "#7a1f2b", "#08663f", "#b01e12"),
    "Charcoal" to ThemeChoice("#23272e", "#e9e7e1", "#23272e", "#08663f", "#b01e12"),
    "Orange" to ThemeChoice("#c2510a", "#f7ead9", "#c2510a", "#08663f", "#b01e12"),
    "White" to ThemeChoice("#0847b4", "#ffffff", "#0847b4", "#08663f", "#b01e12"),
    "Dark" to ThemeChoice("#0b3d91", "#171a1f", "#2f7de1", "#3ecf8e", "#ff8a7d")
)

data class Settings(
    var profileName: String = "", var workspaceName: String = "My Ledger",
    var income: Double = 0.0, var dailyLimit: Double = 0.0,
    var currency: String = "PKR", var bankKeep: Double = 0.0,
    var cashWithdraw: Double = 0.0, var filer: Boolean = false,
    var hblFeePct: Double = 0.0, var taxOnFeePct: Double = 0.0,
    var tax236yPct: Double = 0.0,
    var accounts: MutableList<String> = mutableListOf("Cash"),
    var accountCurrencies: MutableMap<String, String> = mutableMapOf(),
    var accountCountries: MutableMap<String, String> = mutableMapOf(),
    var guideSeen: Boolean = false, var country: String = "",
    var setupDone: Boolean = false, var theme: ThemeChoice = ThemeChoice(),
    var laundryRate: Double = 0.0, var laundryEstimate: Double = 0.0,
    var messEnabled: Boolean = false, var laundryEnabled: Boolean = false
)

data class ActivityItem(val id: String, val at: String, val text: String)

data class LedgerState(
    var version: Int = 1,
    var settings: Settings = Settings(),
    var transactions: MutableList<Tx> = mutableListOf(),
    var categories: MutableList<Category> = mutableListOf(),
    var subscriptions: MutableList<Sub> = mutableListOf(),
    var messMeals: MutableList<Meal> = mutableListOf(),
    var messMonths: MutableList<MessMonth> = mutableListOf(),
    var laundry: MutableList<LaundryEntry> = mutableListOf(),
    var bills: MutableList<Bill> = mutableListOf(),
    var goals: MutableList<Goal> = mutableListOf(),
    var loans: MutableList<Loan> = mutableListOf(),
    var activity: MutableList<ActivityItem> = mutableListOf()
)

fun uid(): String =
    (1..8).map { "abcdefghijklmnopqrstuvwxyz0123456789".random() }.joinToString("") +
        System.currentTimeMillis().toString(36)

fun todayISO(): String = LocalDate.now().toString()
fun monthOf(iso: String): String = if (iso.length >= 7) iso.substring(0, 7) else iso
fun daysInMonth(ym: String): Int = try { YearMonth.parse(ym).lengthOfMonth() } catch (e: Exception) { 30 }
fun monthLabel(ym: String): String = try {
    YearMonth.parse(ym).format(DateTimeFormatter.ofPattern("MMMM yyyy", Locale.ENGLISH))
} catch (e: Exception) { ym }

fun shiftMonth(ym: String, by: Int): String = try {
    YearMonth.parse(ym).plusMonths(by.toLong()).toString()
} catch (e: Exception) { ym }

fun fmtDate(iso: String): String = if (iso.isEmpty()) "—" else try {
    LocalDate.parse(iso).format(DateTimeFormatter.ofPattern("d MMM yyyy", Locale.ENGLISH))
} catch (e: Exception) { iso }

fun blankState(): LedgerState = LedgerState(
    categories = mutableListOf(
        Category(uid(), "Food", 0.0, "#12805c"),
        Category(uid(), "Transport", 0.0, "#0b5ed7"),
        Category(uid(), "Bills", 0.0, "#9a6700"),
        Category(uid(), "Shopping", 0.0, "#5b6b82"),
        Category(uid(), "Subscriptions", 0.0, "#0e7490"),
        Category(uid(), "Other", 0.0, "#5b6b82")
    )
)

/* Cash vs Online: the Cash account is physical cash; every bank,
   wallet and card account is Online. */
fun isCashAccount(account: String): Boolean = account.trim().lowercase() == "cash"
fun payMode(account: String): String = if (isCashAccount(account)) "Cash" else "Online"
fun accountCurrency(st: Settings, account: String): String = st.accountCurrencies[account] ?: st.currency
fun inMainCurrency(st: Settings, account: String): Boolean = accountCurrency(st, account) == st.currency

/* Subscription tax estimate: bank foreign fee + tax on the fee +
   payment tax. Rates live in Settings and stay zero until filled. */
fun subEst(sub: Sub, st: Settings): Pair<Double, Double> {
    val uplift = (st.hblFeePct * (1 + st.taxOnFeePct / 100) + st.tax236yPct) / 100
    val international = sub.price * (1 + uplift)
    return when (sub.local) {
        true -> sub.price to sub.price
        false -> international to international
        null -> sub.price to international
    }
}

class MonthMath(val state: LedgerState, val month: String) {
    private val st get() = state.settings
    val txs = state.transactions.filter { monthOf(it.date) == month }
    private val mainTxs = txs.filter { inMainCurrency(st, it.account) }
    val incomeTx = mainTxs.filter { it.type == "income" }.sumOf { it.amount }
    val expenses = mainTxs.filter { it.type == "expense" }
    val subsActual = expenses.filter { it.category == "Subscriptions" }.sumOf { it.amount }
    val spentOther = expenses.filter { it.category != "Subscriptions" }.sumOf { it.amount }
    private val activeSubs = state.subscriptions.filter { it.active && inMainCurrency(st, it.account) }
    val subsBase = activeSubs.sumOf { it.price }
    val subsLow = activeSubs.sumOf { subEst(it, st).first }
    val subsHigh = activeSubs.sumOf { subEst(it, st).second }
    val subsLine = max(subsHigh, subsActual)
    private val reserveUntil: String = LocalDate.now().plusDays(31).toString()
    val billsDue = state.bills.filter {
        !it.paid && (monthOf(it.due) == month ||
            (month == monthOf(todayISO()) && it.due > "$month-31" && it.due <= reserveUntil))
    }
    val billsUnpaid = billsDue.filter { inMainCurrency(st, it.account) }.sumOf { it.amount }
    val messRecord = state.messMonths.find { it.month == month }
    private val messLogged = state.messMeals.filter { monthOf(it.date) == month }.sumOf { it.price }
    val messTotal = max(messLogged, messRecord?.total ?: 0.0)
    val messAdvance = messRecord?.advance ?: 0.0
    val messDue = max(0.0, messTotal - messAdvance)
    private val messBillsUnpaid = billsDue
        .filter { it.name.lowercase().contains("mess") && inMainCurrency(st, it.account) }
        .sumOf { it.amount }
    val messAdvanceOut = messAdvance +
        if (messRecord?.paid == true) 0.0 else max(0.0, messDue - messBillsUnpaid)
    val laundryTotal = state.laundry.filter { monthOf(it.date) == month }
        .sumOf { it.pieces * it.rate }
    val income = st.income + incomeTx
    val totalOut = spentOther + subsLine + billsUnpaid + messAdvanceOut
    val remaining = income - totalOut
    val dim = daysInMonth(month)
    val isCurrent = monthOf(todayISO()) == month
    val dayOfMonth = when {
        isCurrent -> LocalDate.now().dayOfMonth
        month < monthOf(todayISO()) -> dim
        else -> 0
    }
    val daysLeft = max(1, dim - dayOfMonth + if (isCurrent) 1 else 0)
    val safeToday: Double = run {
        val raw = if (month < monthOf(todayISO())) 0.0 else remaining / daysLeft
        if (st.dailyLimit > 0) min(raw, st.dailyLimit) else raw
    }
    val cashSpent = expenses.filter { isCashAccount(it.account) }.sumOf { it.amount }
    val onlineSpent = expenses.filter { !isCashAccount(it.account) }.sumOf { it.amount }

    /* One spent-per-category calculation for Dashboard and Budgets,
       so the two screens can never disagree. */
    fun catSpent(name: String): Double = when (name) {
        "Subscriptions" -> subsLine
        "Mess" -> messTotal
        "Laundry" -> laundryTotal
        else -> expenses.filter { it.category == name }.sumOf { it.amount }
    }
}

/* ---------------- JSON, same shape as desktop/web ---------------- */

private fun JSONObject.str(key: String, fallback: String = ""): String =
    if (isNull(key)) fallback else optString(key, fallback)

private fun JSONObject.dbl(key: String): Double = if (isNull(key)) 0.0 else optDouble(key, 0.0)
private fun JSONObject.int(key: String): Int = if (isNull(key)) 0 else optInt(key, 0)
private fun JSONObject.bool(key: String, fallback: Boolean = false): Boolean =
    if (isNull(key)) fallback else optBoolean(key, fallback)

fun LedgerState.toJson(): JSONObject {
    val s = settings
    val settingsJson = JSONObject()
        .put("profileName", s.profileName).put("workspaceName", s.workspaceName)
        .put("income", s.income).put("dailyLimit", s.dailyLimit)
        .put("currency", s.currency).put("bankKeep", s.bankKeep)
        .put("cashWithdraw", s.cashWithdraw).put("filer", s.filer)
        .put("hblFeePct", s.hblFeePct).put("taxOnFeePct", s.taxOnFeePct)
        .put("tax236yPct", s.tax236yPct)
        .put("accounts", JSONArray(s.accounts))
        .put("accountCurrencies", JSONObject(s.accountCurrencies as Map<*, *>))
        .put("accountCountries", JSONObject(s.accountCountries as Map<*, *>))
        .put("guideSeen", s.guideSeen).put("country", s.country)
        .put("setupDone", s.setupDone)
        .put("theme", JSONObject()
            .put("header", s.theme.header).put("bg", s.theme.bg)
            .put("accent", s.theme.accent).put("green", s.theme.green)
            .put("red", s.theme.red))
        .put("laundryRate", s.laundryRate).put("laundryEstimate", s.laundryEstimate)
        .put("messEnabled", s.messEnabled).put("laundryEnabled", s.laundryEnabled)

    fun <T> arr(items: List<T>, f: (T) -> JSONObject): JSONArray {
        val a = JSONArray(); items.forEach { a.put(f(it)) }; return a
    }

    return JSONObject()
        .put("version", 1)
        .put("settings", settingsJson)
        .put("transactions", arr(transactions) {
            JSONObject().put("id", it.id).put("type", it.type).put("title", it.title)
                .put("amount", it.amount).put("date", it.date).put("category", it.category)
                .put("account", it.account).put("toAccount", it.toAccount)
                .put("note", it.note).put("tags", it.tags).put("recurring", it.recurring)
        })
        .put("categories", arr(categories) {
            JSONObject().put("id", it.id).put("name", it.name).put("limit", it.limit)
                .put("color", it.color).put("icon", it.icon)
        })
        .put("subscriptions", arr(subscriptions) {
            val o = JSONObject().put("id", it.id).put("name", it.name).put("plan", it.plan)
                .put("price", it.price).put("account", it.account)
                .put("active", it.active).put("brand", it.brand)
            if (it.renewalDay != null) o.put("renewalDay", it.renewalDay)
            else o.put("renewalDay", JSONObject.NULL)
            if (it.local != null) o.put("local", it.local) else o.put("local", JSONObject.NULL)
            o
        })
        .put("messMeals", arr(messMeals) {
            JSONObject().put("id", it.id).put("date", it.date).put("type", it.type)
                .put("price", it.price).put("note", it.note)
        })
        .put("messMonths", arr(messMonths) {
            JSONObject().put("id", it.id).put("month", it.month).put("total", it.total)
                .put("meals", it.meals).put("advance", it.advance)
                .put("advanceAccount", it.advanceAccount).put("note", it.note)
                .put("paid", it.paid)
        })
        .put("laundry", arr(laundry) {
            JSONObject().put("id", it.id).put("date", it.date).put("pieces", it.pieces)
                .put("rate", it.rate).put("note", it.note).put("txId", it.txId)
        })
        .put("bills", arr(bills) {
            JSONObject().put("id", it.id).put("name", it.name).put("amount", it.amount)
                .put("due", it.due).put("account", it.account)
                .put("recurring", it.recurring).put("paid", it.paid).put("note", it.note)
        })
        .put("goals", arr(goals) {
            JSONObject().put("id", it.id).put("name", it.name).put("target", it.target)
                .put("saved", it.saved).put("deadline", it.deadline)
        })
        .put("loans", arr(loans) { l ->
            JSONObject().put("id", l.id).put("person", l.person).put("amount", l.amount)
                .put("direction", l.direction).put("date", l.date).put("due", l.due)
                .put("settled", l.settled).put("note", l.note).put("account", l.account)
                .put("repayments", arr(l.repayments) { r ->
                    JSONObject().put("id", r.id).put("amount", r.amount).put("date", r.date)
                        .put("account", r.account).put("note", r.note)
                })
        })
        .put("activity", arr(activity) {
            JSONObject().put("id", it.id).put("at", it.at).put("text", it.text)
        })
}

fun ledgerFromJson(root: JSONObject): LedgerState {
    val sj = root.optJSONObject("settings") ?: JSONObject()
    val tj = sj.optJSONObject("theme") ?: JSONObject()
    fun strMap(o: JSONObject?): MutableMap<String, String> {
        val m = mutableMapOf<String, String>()
        o?.keys()?.forEach { k -> m[k] = o.optString(k) }
        return m
    }
    val accountsArr = sj.optJSONArray("accounts")
    val settings = Settings(
        profileName = sj.str("profileName"),
        workspaceName = sj.str("workspaceName", "My Ledger"),
        income = sj.dbl("income"), dailyLimit = sj.dbl("dailyLimit"),
        currency = sj.str("currency", "PKR"), bankKeep = sj.dbl("bankKeep"),
        cashWithdraw = sj.dbl("cashWithdraw"), filer = sj.bool("filer"),
        hblFeePct = sj.dbl("hblFeePct"), taxOnFeePct = sj.dbl("taxOnFeePct"),
        tax236yPct = sj.dbl("tax236yPct"),
        accounts = if (accountsArr != null && accountsArr.length() > 0)
            MutableList(accountsArr.length()) { accountsArr.optString(it) }
        else mutableListOf("Cash"),
        accountCurrencies = strMap(sj.optJSONObject("accountCurrencies")),
        accountCountries = strMap(sj.optJSONObject("accountCountries")),
        guideSeen = sj.bool("guideSeen"), country = sj.str("country"),
        setupDone = sj.bool("setupDone"),
        theme = ThemeChoice(
            tj.str("header", "#0847b4"), tj.str("bg", "#ecdfc4"),
            tj.str("accent", "#0847b4"), tj.str("green", "#08663f"),
            tj.str("red", "#b01e12")
        ),
        laundryRate = sj.dbl("laundryRate"), laundryEstimate = sj.dbl("laundryEstimate"),
        messEnabled = sj.bool("messEnabled"), laundryEnabled = sj.bool("laundryEnabled")
    )

    fun <T> list(key: String, f: (JSONObject) -> T): MutableList<T> {
        val a = root.optJSONArray(key) ?: return mutableListOf()
        return MutableList(a.length()) { f(a.optJSONObject(it) ?: JSONObject()) }
    }

    return LedgerState(
        version = 1,
        settings = settings,
        transactions = list("transactions") {
            Tx(it.str("id", uid()), it.str("type", "expense"), it.str("title"),
                it.dbl("amount"), it.str("date", todayISO()), it.str("category", "Other"),
                it.str("account", "Cash"), it.str("toAccount"), it.str("note"),
                it.str("tags"), it.bool("recurring"))
        },
        categories = list("categories") {
            Category(it.str("id", uid()), it.str("name"), it.dbl("limit"),
                it.str("color", "#5b6b82"), it.str("icon"))
        },
        subscriptions = list("subscriptions") {
            Sub(it.str("id", uid()), it.str("name"), it.str("plan"), it.dbl("price"),
                it.str("account", "Cash"),
                if (it.isNull("renewalDay")) null else it.optInt("renewalDay"),
                if (it.isNull("local")) null else it.optBoolean("local"),
                it.bool("active", true), it.str("brand"))
        },
        messMeals = list("messMeals") {
            Meal(it.str("id", uid()), it.str("date", todayISO()), it.str("type"),
                it.dbl("price"), it.str("note"))
        },
        messMonths = list("messMonths") {
            MessMonth(it.str("id", uid()), it.str("month"), it.dbl("total"),
                it.int("meals"), it.dbl("advance"), it.str("advanceAccount", "Cash"),
                it.str("note"), it.bool("paid"))
        },
        laundry = list("laundry") {
            LaundryEntry(it.str("id", uid()), it.str("date", todayISO()),
                it.int("pieces"), it.dbl("rate"), it.str("note"), it.str("txId"))
        },
        bills = list("bills") {
            Bill(it.str("id", uid()), it.str("name"), it.dbl("amount"),
                it.str("due", todayISO()), it.str("account", "Cash"),
                it.bool("recurring"), it.bool("paid"), it.str("note"))
        },
        goals = list("goals") {
            Goal(it.str("id", uid()), it.str("name"), it.dbl("target"),
                it.dbl("saved"), it.str("deadline"))
        },
        loans = list("loans") { l ->
            val reps = l.optJSONArray("repayments")
            Loan(l.str("id", uid()), l.str("person"), l.dbl("amount"),
                l.str("direction", "lent"), l.str("date", todayISO()), l.str("due"),
                l.bool("settled"), l.str("note"), l.str("account", "Cash"),
                if (reps == null) mutableListOf() else MutableList(reps.length()) { i ->
                    val r = reps.optJSONObject(i) ?: JSONObject()
                    Repayment(r.str("id", uid()), r.dbl("amount"),
                        r.str("date", todayISO()), r.str("account", "Cash"), r.str("note"))
                })
        },
        activity = list("activity") {
            ActivityItem(it.str("id", uid()), it.str("at"), it.str("text"))
        }
    )
}

/* Account catalogue: picking one adds it to the user's own accounts.
   Currency is the usual home currency, only a starting label. */
data class AccountOption(val name: String, val currency: String, val country: String)
data class AccountGroup(val label: String, val options: List<AccountOption>)

private fun opts(country: String, currency: String, names: List<String>) =
    names.map { AccountOption(it, currency, country) }

val ACCOUNT_GROUPS: List<AccountGroup> = listOf(
    AccountGroup("Cash & cards", opts("Pakistan", "PKR", listOf("Cash", "Debit Card", "Credit Card"))),
    AccountGroup("Pakistan — banks", opts("Pakistan", "PKR", listOf(
        "HBL", "MCB", "UBL", "Meezan Bank", "Allied Bank", "Bank Alfalah", "Faysal Bank",
        "Askari Bank", "Bank AL Habib", "JS Bank", "Soneri Bank", "Bank of Punjab",
        "National Bank of Pakistan", "Standard Chartered", "HabibMetro", "Samba Bank",
        "Silkbank", "Summit Bank", "BankIslami", "Dubai Islamic Bank Pakistan", "Al Baraka",
        "MCB Islamic", "UBL Ameen", "First Women Bank"))),
    AccountGroup("Pakistan — microfinance banks", opts("Pakistan", "PKR", listOf(
        "NRSP Microfinance", "Khushhali Microfinance", "FINCA Microfinance",
        "U Microfinance", "Telenor Microfinance", "Mobilink Microfinance"))),
    AccountGroup("Pakistan — wallets & digital payments", opts("Pakistan", "PKR", listOf(
        "JazzCash", "Easypaisa", "Raast", "SadaPay", "NayaPay", "1Link", "PayFast",
        "Keenu", "Finja", "TAG", "Zindigi", "MyABL", "HBL Konnect", "MCB Lite",
        "UBL Omni", "Alfa (Bank Alfalah)", "Meezan Mobile"))),
    AccountGroup("India — banks & payments", opts("India", "INR", listOf(
        "SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra",
        "Punjab National Bank", "Bank of Baroda", "Canara Bank", "Union Bank of India",
        "IDFC First", "Yes Bank", "IndusInd Bank", "Federal Bank", "RBL Bank",
        "UPI", "PhonePe", "Paytm", "BHIM", "RuPay"))),
    AccountGroup("International — banks",
        opts("United States", "USD", listOf("Chase", "Bank of America", "Wells Fargo", "Citibank", "Goldman Sachs", "Morgan Stanley")) +
        opts("United Kingdom", "GBP", listOf("HSBC", "Barclays", "Lloyds", "Standard Chartered")) +
        opts("Europe", "EUR", listOf("Deutsche Bank", "BNP Paribas", "Santander", "UBS")) +
        opts("UAE", "AED", listOf("Emirates NBD", "ADCB", "FAB", "Mashreq")) +
        opts("Saudi Arabia", "SAR", listOf("Al Rajhi", "Saudi National Bank")) +
        opts("Qatar", "QAR", listOf("Qatar National Bank")) +
        opts("Singapore", "SGD", listOf("DBS", "OCBC", "UOB")) +
        opts("Malaysia", "MYR", listOf("Maybank", "CIMB"))),
    AccountGroup("International — payments", opts("International", "USD", listOf(
        "Visa", "Mastercard", "American Express", "UnionPay", "PayPal", "Wise",
        "Payoneer", "Stripe", "Apple Pay", "Google Pay", "Samsung Pay",
        "SWIFT/IBAN Bank Transfer")))
)

val CURRENCIES = listOf("PKR", "USD", "EUR", "GBP", "AED", "SAR", "INR", "QAR", "SGD", "MYR")
val COUNTRY_CURRENCY = mapOf(
    "Pakistan" to "PKR", "India" to "INR", "United Arab Emirates" to "AED",
    "Saudi Arabia" to "SAR", "United States" to "USD", "United Kingdom" to "GBP",
    "Qatar" to "QAR", "Singapore" to "SGD", "Malaysia" to "MYR"
)
