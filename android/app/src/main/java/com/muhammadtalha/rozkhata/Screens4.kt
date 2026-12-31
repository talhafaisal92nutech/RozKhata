package com.muhammadtalha.rozkhata

/* RozKhata — Roz ka hisaab, saaf nazar.
   © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
   More menu, settings, sync, backup, colours and help. */

import android.content.Intent
import android.net.Uri
import android.provider.Settings as AndroidSettings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.material.icons.filled.AccountBalanceWallet
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.Handshake
import androidx.compose.material.icons.filled.Help
import androidx.compose.material.icons.filled.LocalLaundryService
import androidx.compose.material.icons.filled.Receipt
import androidx.compose.material.icons.filled.Restaurant
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Subscriptions
import androidx.compose.material3.AlertDialog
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
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.FileProvider
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File

@Composable
fun MoreScreen(holder: AppHolder, go: (Screen) -> Unit) {
    val pal = holder.pal
    val items = mutableListOf(
        Triple(Screen.Subscriptions, "Subscriptions", Icons.Filled.Subscriptions),
        Triple(Screen.Bills, "Bills", Icons.Filled.Receipt),
        Triple(Screen.Reports, "Reports", Icons.Filled.BarChart),
        Triple(Screen.Udhaar, "Udhaar", Icons.Filled.Handshake),
        Triple(Screen.Goals, "Savings goals", Icons.Filled.Flag),
        Triple(Screen.Tools, "Tools", Icons.Filled.Build)
    )
    if (holder.st.messEnabled) {
        items.add(Triple(Screen.Mess, "Mess tracker", Icons.Filled.Restaurant))
    }
    if (holder.st.laundryEnabled) {
        items.add(Triple(Screen.Laundry, "Laundry", Icons.Filled.LocalLaundryService))
    }
    items.add(Triple(Screen.Settings, "Settings", Icons.Filled.Settings))
    items.add(Triple(Screen.Help, "Help and about", Icons.Filled.Help))

    LazyColumn(Modifier.fillMaxWidth()) {
        item { ScreenTitle(pal, "More", "Everything else in your khata") }
        items(items) { (screen, label, icon: ImageVector) ->
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 4.dp)
                    .clip(RoundedCornerShape(12.dp)).background(pal.surface)
                    .border(1.dp, pal.border, RoundedCornerShape(12.dp))
                    .clickable { go(screen) }.padding(14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(icon, contentDescription = label, tint = pal.accent, modifier = Modifier.size(26.dp))
                Spacer(Modifier.width(12.dp))
                Text(label, color = pal.text, fontWeight = FontWeight.SemiBold, fontSize = 16.sp,
                    modifier = Modifier.weight(1f))
                Icon(Icons.Filled.ChevronRight, contentDescription = null, tint = pal.dim)
            }
        }
        item {
            Spacer(Modifier.height(16.dp))
            Row(
                Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                RozKhataLogo(28.dp)
                Spacer(Modifier.width(8.dp))
                Text(
                    "RozKhata · © 2026 Muhammad Talha · RK-MT-2026-001",
                    color = pal.dim, fontSize = 12.sp
                )
            }
            Spacer(Modifier.height(80.dp))
        }
    }
}

@Composable
fun SettingsScreen(holder: AppHolder, onSyncDone: (String) -> Unit) {
    val pal = holder.pal
    val st = holder.st
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var profileName by remember { mutableStateOf(st.profileName) }
    var country by remember { mutableStateOf(st.country) }
    var currency by remember { mutableStateOf(st.currency) }
    var income by remember { mutableStateOf(trimNum(st.income)) }
    var dailyLimit by remember { mutableStateOf(trimNum(st.dailyLimit)) }
    var bankKeep by remember { mutableStateOf(trimNum(st.bankKeep)) }
    var cashWithdraw by remember { mutableStateOf(trimNum(st.cashWithdraw)) }
    var feePct by remember { mutableStateOf(trimNum(st.hblFeePct)) }
    var taxOnFee by remember { mutableStateOf(trimNum(st.taxOnFeePct)) }
    var tax236 by remember { mutableStateOf(trimNum(st.tax236yPct)) }
    var accountSearch by remember { mutableStateOf("") }
    var ownBank by remember { mutableStateOf("") }
    var ownCountry by remember { mutableStateOf("") }
    var ownCurrency by remember { mutableStateOf(st.currency) }
    var syncOwner by remember { mutableStateOf(holder.store.syncConfig()?.owner ?: "") }
    var syncRepo by remember { mutableStateOf(holder.store.syncConfig()?.repo ?: "") }
    var syncToken by remember { mutableStateOf("") }
    var syncStatus by remember { mutableStateOf("") }
    var updateStatus by remember { mutableStateOf("") }
    var pendingUpdate by remember { mutableStateOf<UpdateInfo?>(null) }
    var confirmReset by remember { mutableStateOf(false) }
    var duplicateReport by remember { mutableStateOf<String?>(null) }

    val exportLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.CreateDocument("application/json")
    ) { uri: Uri? ->
        if (uri != null) {
            try {
                val backup = JSONObject()
                    .put("_app", "RozKhata")
                    .put("_tagline", "Roz ka hisaab, saaf nazar")
                    .put("_copyright", "© 2026 Muhammad Talha. All rights reserved.")
                    .put("_signature", SIGNATURE)
                    .put("data", holder.state.toJson())
                context.contentResolver.openOutputStream(uri)?.use {
                    it.write(backup.toString(2).toByteArray(Charsets.UTF_8))
                }
                onSyncDone("Backup saved.")
            } catch (e: Exception) {
                onSyncDone("Backup failed: ${e.message}")
            }
        }
    }
    val importLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri: Uri? ->
        if (uri != null) {
            try {
                val text = context.contentResolver.openInputStream(uri)
                    ?.bufferedReader()?.readText() ?: ""
                val root = JSONObject(text)
                val data = root.optJSONObject("data") ?: root
                holder.store.replaceState(ledgerFromJson(data), "Restored from backup")
                holder.refresh()
                onSyncDone("Backup restored. Your ledger is back.")
            } catch (e: Exception) {
                onSyncDone("Restore failed. That file does not look like a RozKhata backup.")
            }
        }
    }
    val csvLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.CreateDocument("text/csv")
    ) { uri: Uri? ->
        if (uri != null) {
            try {
                val sb = StringBuilder()
                sb.append("RozKhata — Roz ka hisaab, saaf nazar\n")
                sb.append("© 2026 Muhammad Talha. All rights reserved. RK-MT-2026-001\n")
                sb.append("date,type,title,amount,category,account,mode,note\n")
                holder.state.transactions.sortedBy { it.date }.forEach { tx ->
                    fun q(s: String) = "\"" + s.replace("\"", "\"\"") + "\""
                    sb.append(
                        listOf(tx.date, tx.type, q(tx.title), tx.amount.toString(),
                            q(tx.category), q(tx.account), payMode(tx.account), q(tx.note))
                            .joinToString(",") + "\n"
                    )
                }
                context.contentResolver.openOutputStream(uri)?.use {
                    it.write(sb.toString().toByteArray(Charsets.UTF_8))
                }
                onSyncDone("CSV saved.")
            } catch (e: Exception) {
                onSyncDone("CSV export failed: ${e.message}")
            }
        }
    }

    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Settings", "Your name, money and accounts")
            SectionCard(pal, "Profile and income") {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    TextFieldPlain("Your name", profileName, { profileName = it })
                    TextFieldPlain("Country", country, { country = it })
                    PickField("Currency", currency, CURRENCIES, { currency = it })
                    MoneyField(pal, "Monthly income", income, { income = it })
                    MoneyField(pal, "Daily spending limit (0 = none)", dailyLimit, { dailyLimit = it })
                    MoneyField(pal, "Kept in bank for online payments", bankKeep, { bankKeep = it })
                    MoneyField(pal, "Cash withdrawn", cashWithdraw, { cashWithdraw = it })
                    PrimaryButton(pal, "Save profile", {
                        st.profileName = profileName.trim(); st.country = country.trim()
                        st.currency = currency
                        st.income = income.toDoubleOrNull() ?: 0.0
                        st.dailyLimit = dailyLimit.toDoubleOrNull() ?: 0.0
                        st.bankKeep = bankKeep.toDoubleOrNull() ?: 0.0
                        st.cashWithdraw = cashWithdraw.toDoubleOrNull() ?: 0.0
                        holder.save("Settings updated")
                        onSyncDone("Saved.")
                    }, Modifier.fillMaxWidth())
                }
            }
            SectionCard(pal, "Accounts", "Cash is physical cash. Every bank, wallet and card is Online.") {
                st.accounts.forEach { account ->
                    Row(
                        Modifier.fillMaxWidth().padding(vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        BrandMark(account, size = 36.dp, pal = pal)
                        Spacer(Modifier.width(10.dp))
                        Column(Modifier.weight(1f)) {
                            Text(account, color = pal.text, fontWeight = FontWeight.SemiBold)
                            Text(
                                "${payMode(account)} · ${accountCurrency(st, account)}" +
                                    (st.accountCountries[account]?.let { " · $it" } ?: ""),
                                color = pal.dim, fontSize = 12.sp
                            )
                        }
                        if (!isCashAccount(account)) {
                            IconButton(onClick = {
                                st.accounts.remove(account)
                                holder.save("Removed account $account")
                            }) {
                                Icon(Icons.Filled.Delete, contentDescription = "Remove account", tint = pal.red)
                            }
                        }
                    }
                }
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = accountSearch, onValueChange = { accountSearch = it },
                    label = { Text("Search banks and wallets") }, singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(6.dp))
                ACCOUNT_GROUPS.forEach { group ->
                    val matches = group.options.filter {
                        accountSearch.isEmpty() || it.name.contains(accountSearch, true)
                    }.filter { it.name !in st.accounts }
                    if (matches.isNotEmpty()) {
                        Text(group.label, color = pal.dim, fontWeight = FontWeight.Bold, fontSize = 13.sp,
                            modifier = Modifier.padding(top = 8.dp))
                        matches.take(if (accountSearch.isEmpty()) 6 else 30).forEach { opt ->
                            Row(
                                Modifier.fillMaxWidth().clickable {
                                    st.accounts.add(opt.name)
                                    st.accountCurrencies[opt.name] = opt.currency
                                    st.accountCountries[opt.name] = opt.country
                                    holder.save("Added account ${opt.name}")
                                }.padding(vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                BrandMark(opt.name, size = 32.dp, pal = pal)
                                Spacer(Modifier.width(10.dp))
                                Text(opt.name, color = pal.text, modifier = Modifier.weight(1f))
                                Text("Add", color = pal.accent, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
                Spacer(Modifier.height(10.dp))
                Text("Add your own bank", color = pal.text, fontWeight = FontWeight.Bold)
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    TextFieldPlain("Bank or wallet name", ownBank, { ownBank = it })
                    TextFieldPlain("Country", ownCountry, { ownCountry = it })
                    PickField("Currency", ownCurrency, CURRENCIES, { ownCurrency = it })
                    PrimaryButton(pal, "Add my bank", {
                        if (ownBank.isNotBlank() && ownBank.trim() !in st.accounts) {
                            val name = ownBank.trim()
                            st.accounts.add(name)
                            st.accountCurrencies[name] = ownCurrency
                            if (ownCountry.isNotBlank()) st.accountCountries[name] = ownCountry.trim()
                            ownBank = ""; ownCountry = ""
                            holder.save("Added account $name")
                        }
                    }, Modifier.fillMaxWidth())
                }
            }
            SectionCard(pal, "Optional trackers") {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("Mess tracker", color = pal.text, fontWeight = FontWeight.SemiBold)
                        Text("Hostel food with advances", color = pal.dim, fontSize = 13.sp)
                    }
                    Switch(checked = st.messEnabled, onCheckedChange = {
                        st.messEnabled = it; holder.save()
                    })
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("Laundry tracker", color = pal.text, fontWeight = FontWeight.SemiBold)
                        Text("Per-piece washing log", color = pal.dim, fontSize = 13.sp)
                    }
                    Switch(checked = st.laundryEnabled, onCheckedChange = {
                        st.laundryEnabled = it; holder.save()
                    })
                }
            }
            SectionCard(pal, "Colours", "Pick a ready set. The whole app follows.") {
                THEME_PRESETS.chunked(3).forEach { rowPresets ->
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        rowPresets.forEach { (name, theme) ->
                            val selected = st.theme.header == theme.header && st.theme.bg == theme.bg
                            Box(
                                Modifier.weight(1f).clip(RoundedCornerShape(12.dp))
                                    .background(parseColour(theme.bg))
                                    .border(
                                        if (selected) 3.dp else 1.dp,
                                        if (selected) pal.accent else pal.border,
                                        RoundedCornerShape(12.dp)
                                    )
                                    .clickable {
                                        st.theme = theme.copy()
                                        holder.save("Colour set: $name")
                                    }
                                    .padding(10.dp)
                            ) {
                                Column {
                                    Box(
                                        Modifier.fillMaxWidth().height(18.dp)
                                            .clip(RoundedCornerShape(6.dp))
                                            .background(parseColour(theme.header))
                                    )
                                    Spacer(Modifier.height(6.dp))
                                    Text(name, color = parseColour(theme.header),
                                        fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                }
                            }
                        }
                        repeat(3 - rowPresets.size) { Spacer(Modifier.weight(1f)) }
                    }
                    Spacer(Modifier.height(8.dp))
                }
            }
            SectionCard(pal, "Subscription fee estimate", "Only used to estimate the real charged amount") {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    MoneyField(pal, "Bank foreign fee %", feePct, { feePct = it })
                    MoneyField(pal, "Tax on that fee %", taxOnFee, { taxOnFee = it })
                    MoneyField(pal, "Payment tax %", tax236, { tax236 = it })
                    PrimaryButton(pal, "Save fee rates", {
                        st.hblFeePct = feePct.toDoubleOrNull() ?: 0.0
                        st.taxOnFeePct = taxOnFee.toDoubleOrNull() ?: 0.0
                        st.tax236yPct = tax236.toDoubleOrNull() ?: 0.0
                        holder.save("Fee rates updated")
                        onSyncDone("Saved.")
                    }, Modifier.fillMaxWidth())
                }
            }
            SectionCard(
                pal, "Sync with desktop",
                "Your ledger lives in a private GitHub repo as ledger.json. " +
                    "Entries added on desktop or by your assistant come here, and yours go there."
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    TextFieldPlain("GitHub username", syncOwner, { syncOwner = it })
                    TextFieldPlain("Private repo name", syncRepo, { syncRepo = it })
                    OutlinedTextField(
                        value = syncToken, onValueChange = { syncToken = it },
                        label = {
                            Text(
                                if (holder.store.syncConfig() != null)
                                    "Token (saved, paste a new one to change)"
                                else "Fine-grained token, Contents read/write on that repo only"
                            )
                        },
                        singleLine = true,
                        visualTransformation = PasswordVisualTransformation(),
                        modifier = Modifier.fillMaxWidth()
                    )
                    Text(
                        "The token is encrypted on this phone and never leaves it except to GitHub.",
                        color = pal.dim, fontSize = 12.sp
                    )
                    PrimaryButton(pal, "Save sync and sync now", {
                        val existing = holder.store.syncConfig()
                        val token = syncToken.ifBlank { existing?.token ?: "" }
                        if (syncOwner.isBlank() || syncRepo.isBlank() || token.isBlank()) {
                            syncStatus = "Fill username, repo and token first."
                        } else {
                            holder.store.saveSyncConfig(
                                SyncConfig(syncOwner.trim(), syncRepo.trim(), token = token)
                            )
                            syncToken = ""
                            syncStatus = "Syncing..."
                            scope.launch {
                                val result = withContext(Dispatchers.IO) { holder.store.syncNow() }
                                holder.refresh()
                                syncStatus = result
                            }
                        }
                    }, Modifier.fillMaxWidth())
                    if (holder.store.syncConfig() != null) {
                        Row {
                            TextButton(onClick = {
                                syncStatus = "Syncing..."
                                scope.launch {
                                    val result = withContext(Dispatchers.IO) { holder.store.syncNow() }
                                    holder.refresh()
                                    syncStatus = result
                                }
                            }) { Text("Sync now") }
                            TextButton(onClick = {
                                holder.store.clearSyncConfig()
                                syncStatus = "Sync turned off on this phone. The ledger stays here."
                                holder.refresh()
                            }) { Text("Turn sync off", color = pal.red) }
                        }
                    }
                    if (syncStatus.isNotEmpty()) {
                        Text(syncStatus, color = pal.text, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
            SectionCard(pal, "App update", "Version ${BuildConfig.VERSION_NAME} · no Play Store needed") {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    PrimaryButton(pal, "Check for update", {
                        updateStatus = "Checking..."
                        scope.launch {
                            val info = withContext(Dispatchers.IO) {
                                checkForUpdate(BuildConfig.VERSION_NAME)
                            }
                            if (info == null) {
                                updateStatus = "You are on the latest version."
                                pendingUpdate = null
                            } else {
                                pendingUpdate = info
                                updateStatus = "RozKhata ${info.version} is ready."
                            }
                        }
                    }, Modifier.fillMaxWidth())
                    pendingUpdate?.let { info ->
                        PrimaryButton(pal, "Download and install ${info.version}", {
                            updateStatus = "Downloading..."
                            scope.launch {
                                val file = withContext(Dispatchers.IO) {
                                    downloadApk(context, info.apkUrl, info.version)
                                }
                                if (file == null) {
                                    updateStatus = "Download failed. Check your internet and try again."
                                } else {
                                    updateStatus = "Opening the installer..."
                                    val uri = FileProvider.getUriForFile(
                                        context, "${context.packageName}.fileprovider", file
                                    )
                                    val intent = Intent(Intent.ACTION_VIEW).apply {
                                        setDataAndType(uri, "application/vnd.android.package-archive")
                                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                    }
                                    try {
                                        context.startActivity(intent)
                                    } catch (e: Exception) {
                                        updateStatus = "Allow installs from RozKhata in Android settings, then tap again."
                                        try {
                                            context.startActivity(
                                                Intent(
                                                    AndroidSettings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                                    Uri.parse("package:${context.packageName}")
                                                ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                            )
                                        } catch (ignored: Exception) {
                                        }
                                    }
                                }
                            }
                        }, Modifier.fillMaxWidth())
                        Text(
                            "Android will ask you to allow the install. Your ledger stays as it is.",
                            color = pal.dim, fontSize = 12.sp
                        )
                    }
                    if (updateStatus.isNotEmpty()) {
                        Text(updateStatus, color = pal.text, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
            SectionCard(pal, "Backup and data") {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    PrimaryButton(pal, "Download backup (JSON)", {
                        exportLauncher.launch("rozkhata-backup.json")
                    }, Modifier.fillMaxWidth())
                    PrimaryButton(pal, "Restore from backup", {
                        importLauncher.launch(arrayOf("application/json", "text/plain", "*/*"))
                    }, Modifier.fillMaxWidth())
                    PrimaryButton(pal, "Export entries (CSV)", {
                        csvLauncher.launch("rozkhata-entries.csv")
                    }, Modifier.fillMaxWidth())
                    TextButton(onClick = {
                        val report = findDuplicates(holder.state)
                        duplicateReport = if (report.first == 0)
                            "No duplicate entries found. Nothing was deleted."
                        else report.second
                    }) { Text("Check duplicates") }
                    duplicateReport?.let {
                        Text(it, color = pal.text, fontSize = 13.sp)
                    }
                    TextButton(onClick = { confirmReset = true }) {
                        Text("Start fresh (blank ledger)", color = pal.red)
                    }
                }
            }
            SectionCard(pal, "Recent activity") {
                if (holder.state.activity.isEmpty()) {
                    EmptyNote(pal, "Changes you make will show here.")
                } else {
                    holder.state.activity.take(15).forEach { item ->
                        Text("· ${item.text}", color = pal.dim, fontSize = 13.sp,
                            modifier = Modifier.padding(vertical = 2.dp))
                    }
                }
            }
            Spacer(Modifier.height(80.dp))
        }
    }

    if (confirmReset) {
        ConfirmDialog(
            "Start fresh?",
            "This clears the ledger on this phone and starts blank. Download a backup first if you want to keep it.",
            confirmLabel = "Start fresh",
            onConfirm = {
                holder.store.replaceState(blankState(), "Started fresh")
                holder.refresh()
                confirmReset = false
                onSyncDone("Blank ledger ready.")
            },
            onDismiss = { confirmReset = false }
        )
    }
}

/* Exact-copy duplicate check, same rule as desktop/web: one copy is
   always kept, and nothing is deleted without showing it first. */
fun findDuplicates(state: LedgerState): Pair<Int, String> {
    val details = mutableListOf<String>()
    fun <T> dedupe(items: List<T>, key: (T) -> String, label: (T) -> String): List<T> {
        val seen = mutableSetOf<String>()
        val kept = mutableListOf<T>()
        for (item in items) {
            if (!seen.add(key(item))) details.add(label(item)) else kept.add(item)
        }
        return kept
    }
    val txs = dedupe(state.transactions,
        { listOf(it.type, it.title.lowercase(), it.amount, it.date, it.category, it.account).joinToString("|") },
        { "Entry: ${it.title} · ${it.amount} · ${it.date}" })
    val subs = dedupe(state.subscriptions,
        { listOf(it.name.lowercase(), it.plan, it.price, it.account).joinToString("|") },
        { "Subscription: ${it.name} · ${it.price}" })
    val bills = dedupe(state.bills,
        { listOf(it.name.lowercase(), it.amount, it.due, it.account).joinToString("|") },
        { "Bill: ${it.name} · ${it.amount}" })
    if (details.isEmpty()) return 0 to ""
    state.transactions = txs.toMutableList()
    state.subscriptions = subs.toMutableList()
    state.bills = bills.toMutableList()
    return details.size to
        "Removed ${details.size} exact duplicate(s), one copy of each kept:\n" +
        details.joinToString("\n")
}

@Composable
fun HelpScreen(holder: AppHolder) {
    val pal = holder.pal
    LazyColumn(Modifier.fillMaxWidth()) {
        item {
            ScreenTitle(pal, "Help and about")
            SectionCard(pal, "How RozKhata works") {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("1. Add every expense and income with the + button. Mark it Cash or Online.", color = pal.text)
                    Text("2. The dashboard shows what is left and what is safe to spend today.", color = pal.text)
                    Text("3. Budgets keep each category inside its envelope.", color = pal.text)
                    Text("4. Subscriptions show their real logo and renewal day by themselves.", color = pal.text)
                    Text("5. Udhaar tracks who owes you and who you owe, repayments included.", color = pal.text)
                    Text("6. Entries are typed by hand. There is no bank sync, and the app never claims there is.", color = pal.text)
                }
            }
            SectionCard(pal, "About") {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    RozKhataLogo(56.dp)
                    Spacer(Modifier.width(12.dp))
                    Column {
                        Text("RozKhata", color = pal.text, fontWeight = FontWeight.ExtraBold, fontSize = 20.sp)
                        Text("Roz ka hisaab, saaf nazar.", color = pal.dim)
                        Text("Version ${BuildConfig.VERSION_NAME}", color = pal.dim, fontSize = 13.sp)
                    }
                }
                Spacer(Modifier.height(10.dp))
                Text(
                    "© 2026 Muhammad Talha. All rights reserved.\nSignature: RK-MT-2026-001",
                    color = pal.text, fontWeight = FontWeight.SemiBold
                )
                Text(
                    "Brand names and logos belong to their owners. Your ledger stays on " +
                        "your phone, and in your own private repo if you turn sync on.",
                    color = pal.dim, fontSize = 13.sp
                )
            }
            Spacer(Modifier.height(80.dp))
        }
    }
}
