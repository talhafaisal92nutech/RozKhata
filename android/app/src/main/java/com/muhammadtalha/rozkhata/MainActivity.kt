package com.muhammadtalha.rozkhata

/* RozKhata — Roz ka hisaab, saaf nazar.
   © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
   Native Android app in Kotlin with Jetpack Compose. */

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material.icons.filled.PieChart
import androidx.compose.material.icons.filled.Sync
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val store = LedgerStore(applicationContext)
        setContent {
            MaterialTheme {
                RozKhataApp(store)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RozKhataApp(store: LedgerStore) {
    val holder = remember { AppHolder(store) }
    // Read revision so every save redraws the screens.
    @Suppress("UNUSED_EXPRESSION") holder.revision
    val pal = holder.pal
    var splashDone by remember { mutableStateOf(false) }
    var screen by remember { mutableStateOf(Screen.Dashboard) }
    var editingTx by remember { mutableStateOf<Tx?>(null) }
    var addingTx by remember { mutableStateOf(false) }
    val snackbar = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    fun toast(message: String) {
        scope.launch { snackbar.showSnackbar(message) }
    }

    // Pull the latest ledger when the app opens, if sync is set up.
    LaunchedEffect(Unit) {
        if (store.syncConfig() != null) {
            withContext(Dispatchers.IO) { store.syncNow() }
            holder.refresh()
        }
    }

    if (!splashDone) {
        SplashScreen(pal) { splashDone = true }
        return
    }

    if (!holder.st.setupDone) {
        SetupScreen(holder) { holder.refresh() }
        return
    }

    val bottomItems = listOf(
        Triple(Screen.Dashboard, "Home", Icons.Filled.Home),
        Triple(Screen.Entries, "Entries", Icons.Filled.List),
        Triple(Screen.Budgets, "Budgets", Icons.Filled.PieChart),
        Triple(Screen.Calendar, "Calendar", Icons.Filled.CalendarMonth),
        Triple(Screen.More, "More", Icons.Filled.MoreHoriz)
    )
    val moreScreens = setOf(
        Screen.Subscriptions, Screen.Bills, Screen.Reports, Screen.Udhaar,
        Screen.Goals, Screen.Tools, Screen.Mess, Screen.Laundry,
        Screen.Settings, Screen.Help
    )

    Scaffold(
        containerColor = pal.bg,
        snackbarHost = { SnackbarHost(snackbar) },
        topBar = {
            TopAppBar(
                title = {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        RozKhataLogo(34.dp)
                        Spacer(Modifier.width(10.dp))
                        Column {
                            Text(
                                "RozKhata", color = pal.onHeader,
                                fontWeight = FontWeight.ExtraBold, fontSize = 19.sp
                            )
                            Text(
                                "Roz ka hisaab, saaf nazar", color = pal.onHeader,
                                fontSize = 11.sp
                            )
                        }
                    }
                },
                actions = {
                    if (store.syncConfig() != null) {
                        IconButton(onClick = {
                            toast("Syncing...")
                            scope.launch {
                                val result = withContext(Dispatchers.IO) { store.syncNow() }
                                holder.refresh()
                                toast(result)
                            }
                        }) {
                            Icon(
                                Icons.Filled.Sync, contentDescription = "Sync now",
                                tint = pal.onHeader
                            )
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = pal.header)
            )
        },
        bottomBar = {
            NavigationBar(containerColor = pal.surface) {
                bottomItems.forEach { (target, label, icon) ->
                    val selected = screen == target ||
                        (target == Screen.More && screen in moreScreens)
                    NavigationBarItem(
                        selected = selected,
                        onClick = { screen = target },
                        icon = { Icon(icon, contentDescription = label) },
                        label = { Text(label) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = pal.onAccent,
                            selectedTextColor = pal.accent,
                            indicatorColor = pal.accent,
                            unselectedIconColor = pal.dim,
                            unselectedTextColor = pal.dim
                        )
                    )
                }
            }
        },
        floatingActionButton = {
            FloatingActionButton(
                onClick = { addingTx = true },
                containerColor = pal.accent, contentColor = pal.onAccent
            ) {
                Icon(Icons.Filled.Add, contentDescription = "Add entry")
            }
        }
    ) { padding ->
        Box(Modifier.padding(padding).fillMaxSize().background(pal.bg)) {
            when (screen) {
                Screen.Dashboard -> DashboardScreen(holder, go = { screen = it }) { addingTx = true }
                Screen.Entries -> EntriesScreen(holder) { tx ->
                    if (tx == null) addingTx = true else editingTx = tx
                }
                Screen.Budgets -> BudgetsScreen(holder)
                Screen.Calendar -> CalendarScreen(holder) { screen = Screen.Entries }
                Screen.More -> MoreScreen(holder) { screen = it }
                Screen.Subscriptions -> SubscriptionsScreen(holder)
                Screen.Bills -> BillsScreen(holder)
                Screen.Reports -> ReportsScreen(holder)
                Screen.Udhaar -> UdhaarScreen(holder)
                Screen.Goals -> GoalsScreen(holder)
                Screen.Tools -> ToolsScreen(holder)
                Screen.Mess -> MessScreen(holder)
                Screen.Laundry -> LaundryScreen(holder)
                Screen.Settings -> SettingsScreen(holder) { toast(it) }
                Screen.Help -> HelpScreen(holder)
            }
        }
    }

    if (addingTx) {
        EntryEditorDialog(holder, null) { addingTx = false }
    }
    editingTx?.let { tx ->
        EntryEditorDialog(holder, tx) { editingTx = null }
    }
}

/* Opening splash: the khata logo settles in, name and tagline rise,
   a thin line fills, then the ledger opens. Tap to skip. */
@Composable
fun SplashScreen(pal: Palette, onDone: () -> Unit) {
    val logoScale = remember { Animatable(0.6f) }
    val logoAlpha = remember { Animatable(0f) }
    val textAlpha = remember { Animatable(0f) }
    val lineFrac = remember { Animatable(0f) }

    LaunchedEffect(Unit) {
        launch { logoAlpha.animateTo(1f, tween(450)) }
        launch { logoScale.animateTo(1f, tween(650)) }
        delay(350)
        launch { textAlpha.animateTo(1f, tween(450)) }
        lineFrac.animateTo(1f, tween(750))
        delay(250)
        onDone()
    }

    Box(
        Modifier.fillMaxSize().background(pal.bg).clickable { onDone() },
        contentAlignment = Alignment.Center
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Box(
                Modifier.scale(logoScale.value).alpha(logoAlpha.value)
            ) {
                RozKhataLogo(120.dp)
            }
            Spacer(Modifier.height(18.dp))
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.alpha(textAlpha.value)
            ) {
                Text(
                    "RozKhata", color = pal.text,
                    fontWeight = FontWeight.ExtraBold, fontSize = 36.sp
                )
                Text("Roz ka hisaab, saaf nazar", color = pal.dim, fontSize = 16.sp)
                Spacer(Modifier.height(16.dp))
                Box(
                    Modifier.width(160.dp).height(4.dp).clip(RoundedCornerShape(2.dp))
                        .background(pal.surfaceAlt)
                ) {
                    Box(
                        Modifier.fillMaxWidth(lineFrac.value).height(4.dp)
                            .clip(RoundedCornerShape(2.dp)).background(pal.accent)
                    )
                }
                Spacer(Modifier.height(18.dp))
                Text(
                    "© 2026 Muhammad Talha", color = pal.dim, fontSize = 13.sp
                )
            }
        }
    }
}

/* First run: name, country, currency, income, daily limit and a bank.
   Nothing is pre-filled with anyone else's figures. */
@Composable
fun SetupScreen(holder: AppHolder, onDone: () -> Unit) {
    val pal = holder.pal
    var name by remember { mutableStateOf("") }
    var country by remember { mutableStateOf("Pakistan") }
    var currency by remember { mutableStateOf("PKR") }
    var income by remember { mutableStateOf("") }
    var dailyLimit by remember { mutableStateOf("") }
    var bankSearch by remember { mutableStateOf("") }
    var bank by remember { mutableStateOf<AccountOption?>(null) }
    var messOn by remember { mutableStateOf(false) }
    var laundryOn by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf("") }

    LazyColumn(Modifier.fillMaxSize().background(pal.bg)) {
        item {
            Column(
                Modifier.fillMaxWidth().padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                RozKhataLogo(84.dp)
                Spacer(Modifier.height(10.dp))
                Text(
                    "RozKhata", color = pal.text,
                    fontWeight = FontWeight.ExtraBold, fontSize = 30.sp
                )
                Text("Roz ka hisaab, saaf nazar", color = pal.dim)
                Spacer(Modifier.height(6.dp))
                Text(
                    "Set up your ledger once. Everything stays on your phone.",
                    color = pal.dim, fontSize = 14.sp
                )
            }
            SectionCard(pal, "About you") {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    TextFieldPlain("Your name", name, { name = it })
                    PickField(
                        "Country", country,
                        listOf(
                            "Pakistan", "India", "United Arab Emirates", "Saudi Arabia",
                            "United States", "United Kingdom", "Qatar", "Singapore",
                            "Malaysia", "Other"
                        ),
                        {
                            country = it
                            COUNTRY_CURRENCY[it]?.let { c -> currency = c }
                        }
                    )
                    PickField("Currency", currency, CURRENCIES, { currency = it })
                    MoneyField(pal, "Monthly income", income, { income = it })
                    MoneyField(pal, "Daily spending limit (0 = none)", dailyLimit, { dailyLimit = it })
                }
            }
            SectionCard(
                pal, "Your bank or wallet",
                "Cash is always there. Pick one for Online payments; add more later in Settings."
            ) {
                OutlinedTextField(
                    value = bankSearch, onValueChange = { bankSearch = it },
                    label = { Text("Search banks and wallets") }, singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(6.dp))
                if (bank != null) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        BrandMark(bank!!.name, size = 36.dp, pal = pal)
                        Spacer(Modifier.width(10.dp))
                        Text(
                            "Chosen: ${bank!!.name}", color = pal.text,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Spacer(Modifier.height(6.dp))
                }
            }
        }
        val groups = ACCOUNT_GROUPS.map { group ->
            group.label to group.options.filter {
                it.name != "Cash" &&
                    (bankSearch.isEmpty() || it.name.contains(bankSearch, true))
            }
        }.filter { it.second.isNotEmpty() }
        items(groups) { (label, options) ->
            Column(Modifier.padding(horizontal = 14.dp)) {
                Text(label, color = pal.dim, fontWeight = FontWeight.Bold, fontSize = 13.sp,
                    modifier = Modifier.padding(top = 8.dp))
                options.take(if (bankSearch.isEmpty()) 5 else 30).forEach { opt ->
                    Row(
                        Modifier.fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (bank?.name == opt.name) pal.surfaceAlt else pal.surface)
                            .border(1.dp, pal.border, RoundedCornerShape(10.dp))
                            .clickable { bank = opt }
                            .padding(10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        BrandMark(opt.name, size = 34.dp, pal = pal)
                        Spacer(Modifier.width(10.dp))
                        Text(opt.name, color = pal.text, modifier = Modifier.weight(1f))
                        if (bank?.name == opt.name) {
                            Text("Chosen", color = pal.accent, fontWeight = FontWeight.Bold)
                        }
                    }
                    Spacer(Modifier.height(6.dp))
                }
            }
        }
        item {
            SectionCard(pal, "Optional trackers") {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("Mess tracker", color = pal.text, fontWeight = FontWeight.SemiBold)
                        Text("Hostel food with advances", color = pal.dim, fontSize = 13.sp)
                    }
                    Switch(checked = messOn, onCheckedChange = { messOn = it })
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("Laundry tracker", color = pal.text, fontWeight = FontWeight.SemiBold)
                        Text("Per-piece washing log", color = pal.dim, fontSize = 13.sp)
                    }
                    Switch(checked = laundryOn, onCheckedChange = { laundryOn = it })
                }
            }
            if (error.isNotEmpty()) {
                Text(
                    error, color = pal.red, fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(horizontal = 20.dp)
                )
            }
            Box(Modifier.fillMaxWidth().padding(16.dp)) {
                PrimaryButton(pal, "Start my ledger", {
                    val inc = income.toDoubleOrNull() ?: 0.0
                    if (name.isBlank()) {
                        error = "Write your name first."
                        return@PrimaryButton
                    }
                    val st = holder.st
                    st.profileName = name.trim()
                    st.country = country
                    st.currency = currency
                    st.income = inc
                    st.dailyLimit = dailyLimit.toDoubleOrNull() ?: 0.0
                    st.messEnabled = messOn
                    st.laundryEnabled = laundryOn
                    bank?.let { opt ->
                        if (opt.name !in st.accounts) st.accounts.add(opt.name)
                        st.accountCurrencies[opt.name] = opt.currency
                        st.accountCountries[opt.name] = opt.country
                    }
                    st.setupDone = true
                    holder.save("Ledger set up")
                    onDone()
                }, Modifier.fillMaxWidth())
            }
            Text(
                "© 2026 Muhammad Talha. All rights reserved. RK-MT-2026-001",
                color = pal.dim, fontSize = 12.sp,
                modifier = Modifier.padding(horizontal = 20.dp)
            )
            Spacer(Modifier.height(40.dp))
        }
    }
}
