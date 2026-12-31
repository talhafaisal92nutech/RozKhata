package com.muhammadtalha.rozkhata

/* RozKhata — Roz ka hisaab, saaf nazar.
   © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
   Local storage, private-repo sync and update check.

   Sync design (same as desktop): the ledger lives in a PRIVATE GitHub
   repository as ledger.json, wrapped as
   { app, signature, updatedAt, deletedIds, data }. Merging is by item
   id (union); deletions travel as tombstone ids so a deleted entry
   does not come back from the other side. The token is encrypted with
   an Android Keystore key before it touches disk. */

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.KeyStore
import java.time.Instant
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

const val SIGNATURE = "RK-MT-2026-001"
const val UPDATE_REPO_OWNER = "talhafaisal92nutech"
const val UPDATE_REPO = "RozKhata"

data class SyncConfig(
    val owner: String, val repo: String,
    val branch: String = "main", val filePath: String = "ledger.json",
    val token: String
)

class LedgerStore(private val context: Context) {
    private val storeFile: File get() = File(context.filesDir, "ledger-store.json")
    private val configFile: File get() = File(context.filesDir, "sync-config.json")

    var state: LedgerState = blankState()
        private set
    private var updatedAt: String = Instant.EPOCH.toString()
    private var deletedIds: MutableSet<String> = mutableSetOf()
    private var lastSyncedIds: MutableSet<String> = mutableSetOf()

    init {
        loadLocal()
    }

    private fun loadLocal() {
        try {
            if (storeFile.exists()) {
                val wrapper = JSONObject(storeFile.readText())
                state = ledgerFromJson(wrapper.getJSONObject("data"))
                updatedAt = wrapper.optString("updatedAt", Instant.EPOCH.toString())
                deletedIds = jsonStringSet(wrapper.optJSONArray("deletedIds"))
                lastSyncedIds = jsonStringSet(wrapper.optJSONArray("lastSyncedIds"))
                return
            }
        } catch (e: Exception) {
            // A damaged local file must never crash the app; start blank
            // and let sync or backup restore bring the ledger back.
        }
        state = blankState()
        updatedAt = Instant.now().toString()
        persistLocal()
    }

    private fun jsonStringSet(a: JSONArray?): MutableSet<String> {
        val out = mutableSetOf<String>()
        if (a != null) for (i in 0 until a.length()) out.add(a.optString(i))
        return out
    }

    private fun persistLocal() {
        val wrapper = JSONObject()
            .put("app", "RozKhata").put("signature", SIGNATURE)
            .put("updatedAt", updatedAt)
            .put("deletedIds", JSONArray(deletedIds.toList()))
            .put("lastSyncedIds", JSONArray(lastSyncedIds.toList()))
            .put("data", state.toJson())
        val tmp = File(context.filesDir, "ledger-store.json.tmp")
        tmp.writeText(wrapper.toString())
        tmp.renameTo(storeFile)
    }

    /* Save after any change. Anything that was synced before and is
       gone now is a deletion: record a tombstone for it. */
    fun save(message: String? = null) {
        if (!message.isNullOrBlank()) {
            state.activity.add(0, ActivityItem(uid(), Instant.now().toString(), message))
            if (state.activity.size > 100) {
                state.activity = state.activity.take(100).toMutableList()
            }
        }
        val nextIds = idsOf(state)
        for (id in lastSyncedIds) if (id !in nextIds) deletedIds.add(id)
        deletedIds.removeAll(nextIds)
        updatedAt = Instant.now().toString()
        persistLocal()
    }

    fun replaceState(newState: LedgerState, message: String) {
        state = newState
        save(message)
    }

    private fun idsOf(s: LedgerState): MutableSet<String> {
        val ids = mutableSetOf<String>()
        s.transactions.forEach { ids.add(it.id) }
        s.categories.forEach { ids.add(it.id) }
        s.subscriptions.forEach { ids.add(it.id) }
        s.messMeals.forEach { ids.add(it.id) }
        s.messMonths.forEach { ids.add(it.id) }
        s.laundry.forEach { ids.add(it.id) }
        s.bills.forEach { ids.add(it.id) }
        s.goals.forEach { ids.add(it.id) }
        s.loans.forEach { ids.add(it.id) }
        return ids
    }

    /* ---------------- sync config, token encrypted ---------------- */

    fun syncConfig(): SyncConfig? {
        return try {
            if (!configFile.exists()) return null
            val o = JSONObject(configFile.readText())
            val token = decryptToken(o.optString("tokenEnc"))
            if (token.isEmpty()) return null
            SyncConfig(
                o.optString("owner"), o.optString("repo"),
                o.optString("branch", "main"), o.optString("filePath", "ledger.json"),
                token
            )
        } catch (e: Exception) {
            null
        }
    }

    fun saveSyncConfig(cfg: SyncConfig) {
        val o = JSONObject()
            .put("owner", cfg.owner).put("repo", cfg.repo)
            .put("branch", cfg.branch).put("filePath", cfg.filePath)
            .put("tokenEnc", encryptToken(cfg.token))
        configFile.writeText(o.toString())
    }

    fun clearSyncConfig() {
        configFile.delete()
    }

    private fun keystoreKey(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (ks.getEntry("rozkhata-sync", null) as? KeyStore.SecretKeyEntry)?.let { return it.secretKey }
        val gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        gen.init(
            KeyGenParameterSpec.Builder(
                "rozkhata-sync",
                KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
            )
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .build()
        )
        return gen.generateKey()
    }

    private fun encryptToken(token: String): String {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, keystoreKey())
        val iv = cipher.iv
        val ct = cipher.doFinal(token.toByteArray(Charsets.UTF_8))
        return Base64.encodeToString(iv, Base64.NO_WRAP) + ":" +
            Base64.encodeToString(ct, Base64.NO_WRAP)
    }

    private fun decryptToken(enc: String): String {
        if (!enc.contains(":")) return ""
        val (ivB64, ctB64) = enc.split(":", limit = 2)
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(
            Cipher.DECRYPT_MODE, keystoreKey(),
            GCMParameterSpec(128, Base64.decode(ivB64, Base64.NO_WRAP))
        )
        return String(cipher.doFinal(Base64.decode(ctB64, Base64.NO_WRAP)), Charsets.UTF_8)
    }

    /* ---------------- GitHub sync ---------------- */

    private fun gh(cfg: SyncConfig, method: String, path: String, body: JSONObject?): Pair<Int, String> {
        val conn = URL("https://api.github.com$path").openConnection() as HttpURLConnection
        conn.requestMethod = method
        conn.connectTimeout = 15000
        conn.readTimeout = 15000
        conn.setRequestProperty("Authorization", "Bearer ${cfg.token}")
        conn.setRequestProperty("Accept", "application/vnd.github+json")
        conn.setRequestProperty("X-GitHub-Api-Version", "2022-11-28")
        conn.setRequestProperty("User-Agent", "RozKhata-Android")
        if (body != null) {
            conn.doOutput = true
            conn.setRequestProperty("Content-Type", "application/json")
            conn.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
        }
        val code = conn.responseCode
        val stream = if (code in 200..299) conn.inputStream else conn.errorStream
        val text = stream?.bufferedReader()?.readText() ?: ""
        conn.disconnect()
        return code to text
    }

    /* Returns a plain-language result for the UI. Runs on a background
       thread; callers must not call this on the main thread. */
    fun syncNow(): String {
        val cfg = syncConfig() ?: return "Sync is not set up yet."
        return try {
            val (code, text) = gh(
                cfg, "GET",
                "/repos/${cfg.owner}/${cfg.repo}/contents/${cfg.filePath}?ref=${cfg.branch}",
                null
            )
            if (code == 404) {
                // First sync: seed the private repo from this phone.
                val wrapper = syncWrapper()
                val (pushCode, _) = pushRemote(cfg, wrapper, null)
                if (pushCode !in 200..299) return "GitHub write failed ($pushCode)."
                lastSyncedIds = idsOf(state)
                persistLocal()
                return "Synced. Your ledger is now in the private repo."
            }
            if (code !in 200..299) return "GitHub read failed ($code). Check the repo name and token."
            val json = JSONObject(text)
            val remoteText = String(
                Base64.decode(json.optString("content").replace("\n", ""), Base64.DEFAULT),
                Charsets.UTF_8
            )
            val remoteWrapper = JSONObject(remoteText)
            val remoteState = ledgerFromJson(remoteWrapper.optJSONObject("data") ?: JSONObject())
            val remoteDeleted = jsonStringSet(remoteWrapper.optJSONArray("deletedIds"))
            val allDeleted = (deletedIds + remoteDeleted).toMutableSet()
            val remoteUpdatedAt = remoteWrapper.optString("updatedAt", "")
            val localNewer = updatedAt >= remoteUpdatedAt
            val merged = mergeStates(state, remoteState, localNewer, allDeleted)
            val changedLocally = merged.toJson().toString() != state.toJson().toString()
            state = merged
            deletedIds = allDeleted
            updatedAt = if (localNewer) updatedAt else remoteUpdatedAt
            lastSyncedIds = idsOf(merged)
            persistLocal()
            if (merged.toJson().toString() != remoteState.toJson().toString() ||
                allDeleted.size != remoteDeleted.size
            ) {
                val (pushCode, _) = pushRemote(cfg, syncWrapper(), json.optString("sha"))
                if (pushCode !in 200..299) return "Pulled the latest ledger, but the push back failed ($pushCode)."
            }
            if (changedLocally) "Synced. New entries came in from your other device."
            else "Synced. Everything is up to date."
        } catch (e: Exception) {
            "Sync failed: ${e.message ?: "network error"}"
        }
    }

    private fun syncWrapper(): JSONObject = JSONObject()
        .put("app", "RozKhata").put("signature", SIGNATURE)
        .put("updatedAt", updatedAt)
        .put("deletedIds", JSONArray(deletedIds.toList()))
        .put("data", state.toJson())

    private fun pushRemote(cfg: SyncConfig, wrapper: JSONObject, sha: String?): Pair<Int, String> {
        val body = JSONObject()
            .put("message", "RozKhata ledger update $updatedAt")
            .put(
                "content",
                Base64.encodeToString(wrapper.toString(2).toByteArray(Charsets.UTF_8), Base64.NO_WRAP)
            )
            .put("branch", cfg.branch)
        if (!sha.isNullOrEmpty()) body.put("sha", sha)
        return gh(cfg, "PUT", "/repos/${cfg.owner}/${cfg.repo}/contents/${cfg.filePath}", body)
    }

    private fun <T> mergeList(
        local: List<T>, remote: List<T>, localNewer: Boolean,
        dead: Set<String>, idOf: (T) -> String
    ): MutableList<T> {
        val byId = LinkedHashMap<String, T>()
        for (item in remote) if (idOf(item) !in dead) byId[idOf(item)] = item
        for (item in local) {
            if (idOf(item) in dead) continue
            if (!byId.containsKey(idOf(item)) || localNewer) byId[idOf(item)] = item
        }
        return byId.values.toMutableList()
    }

    private fun mergeStates(
        local: LedgerState, remote: LedgerState,
        localNewer: Boolean, dead: Set<String>
    ): LedgerState {
        val out = if (localNewer) local.copy() else remote.copy()
        out.settings = if (localNewer) local.settings else remote.settings
        out.transactions = mergeList(local.transactions, remote.transactions, localNewer, dead) { it.id }
        out.categories = mergeList(local.categories, remote.categories, localNewer, dead) { it.id }
        out.subscriptions = mergeList(local.subscriptions, remote.subscriptions, localNewer, dead) { it.id }
        out.messMeals = mergeList(local.messMeals, remote.messMeals, localNewer, dead) { it.id }
        out.messMonths = mergeList(local.messMonths, remote.messMonths, localNewer, dead) { it.id }
        out.laundry = mergeList(local.laundry, remote.laundry, localNewer, dead) { it.id }
        out.bills = mergeList(local.bills, remote.bills, localNewer, dead) { it.id }
        out.goals = mergeList(local.goals, remote.goals, localNewer, dead) { it.id }
        out.loans = mergeList(local.loans, remote.loans, localNewer, dead) { it.id }
        out.activity = mergeList(local.activity, remote.activity, localNewer, emptySet()) { it.id }
            .sortedByDescending { it.at }.take(100).toMutableList()
        return out
    }
}

/* ---------------- update check (no Play Store) ---------------- */

data class UpdateInfo(val version: String, val apkUrl: String, val pageUrl: String)

/* Asks GitHub Releases for the newest RozKhata Android build. Asset
   names look like RozKhata-Android-1.0.0.apk. Background thread only. */
fun checkForUpdate(currentVersion: String): UpdateInfo? {
    return try {
        val conn = URL(
            "https://api.github.com/repos/$UPDATE_REPO_OWNER/$UPDATE_REPO/releases?per_page=20"
        ).openConnection() as HttpURLConnection
        conn.connectTimeout = 15000
        conn.readTimeout = 15000
        conn.setRequestProperty("Accept", "application/vnd.github+json")
        conn.setRequestProperty("User-Agent", "RozKhata-Android")
        if (conn.responseCode !in 200..299) return null
        val releases = JSONArray(conn.inputStream.bufferedReader().readText())
        conn.disconnect()
        var best: UpdateInfo? = null
        for (i in 0 until releases.length()) {
            val rel = releases.optJSONObject(i) ?: continue
            if (rel.optBoolean("draft")) continue
            val assets = rel.optJSONArray("assets") ?: continue
            for (j in 0 until assets.length()) {
                val asset = assets.optJSONObject(j) ?: continue
                val name = asset.optString("name")
                val m = Regex("""RozKhata-Android-([0-9]+(?:\.[0-9]+)*)\.apk""").matchEntire(name)
                    ?: continue
                val version = m.groupValues[1]
                if (compareVersions(version, currentVersion) > 0 &&
                    (best == null || compareVersions(version, best.version) > 0)
                ) {
                    best = UpdateInfo(
                        version,
                        asset.optString("browser_download_url"),
                        rel.optString("html_url")
                    )
                }
            }
        }
        best
    } catch (e: Exception) {
        null
    }
}

fun compareVersions(a: String, b: String): Int {
    val pa = a.split(".").map { it.toIntOrNull() ?: 0 }
    val pb = b.split(".").map { it.toIntOrNull() ?: 0 }
    for (i in 0 until maxOf(pa.size, pb.size)) {
        val d = (pa.getOrElse(i) { 0 }) - (pb.getOrElse(i) { 0 })
        if (d != 0) return d
    }
    return 0
}

/* Downloads the APK into cache so the system installer can open it.
   Background thread only. */
fun downloadApk(context: Context, url: String, version: String): File? {
    return try {
        val dir = File(context.cacheDir, "updates").apply { mkdirs() }
        val file = File(dir, "RozKhata-Android-$version.apk")
        var current = url
        var redirects = 0
        while (true) {
            val conn = URL(current).openConnection() as HttpURLConnection
            conn.instanceFollowRedirects = false
            conn.connectTimeout = 20000
            conn.readTimeout = 60000
            conn.setRequestProperty("User-Agent", "RozKhata-Android")
            val code = conn.responseCode
            if (code in 300..399 && redirects < 5) {
                current = conn.getHeaderField("Location") ?: return null
                redirects++
                conn.disconnect()
                continue
            }
            if (code !in 200..299) return null
            conn.inputStream.use { input ->
                file.outputStream().use { output -> input.copyTo(output) }
            }
            conn.disconnect()
            break
        }
        if (file.length() > 100_000) file else null
    } catch (e: Exception) {
        null
    }
}
