# RozKhata for Android

**Roz ka hisaab, saaf nazar.** The native Android app, written in
Kotlin with Jetpack Compose by **Muhammad Talha**. No WebView, no
wrapper: real native screens, real charts, your ledger on your phone.

## Features

- Dashboard with balance, safe-to-spend today, Today / Week / Month /
  Year boxes and a last-7-days chart
- Cash and Online entries, categories with icons, search and filters
- Envelope budgets that match the dashboard numbers
- Subscriptions with real brand logos and renewal days
- Bills with due dates, kept aside in the balance until paid
- Month calendar with a total under every day
- Reports: category breakdown, last 6 months, cash against online
- Udhaar ledger: who owes you, who you owe, partial repayments, baqi
- Savings goals and a split-a-bill calculator
- Optional mess tracker (meals, advance, balance) and per-piece
  laundry log
- Pakistani, Indian and international banks and wallets, or add
  your own
- Colour sets, backup download and restore, CSV export
- Optional sync with the desktop app through your own private GitHub
  repo (`ledger.json`); the token is encrypted on the phone
- Update check against GitHub Releases, no Play Store needed

Entries are typed by hand. There is no bank sync.

## Build

Needs JDK 17 and the Android SDK (platform 34).

```bash
cd android
gradle assembleRelease
```

Release signing reads `keystore.properties` next to this folder
(git-ignored, never committed):

```properties
storeFile=../rozkhata-release.jks
storePassword=...
keyAlias=rozkhata
keyPassword=...
```

Without it the release APK is unsigned. The GitHub workflow
(`.github/workflows/release-android.yml`) builds the APK on a Linux
runner and uploads it as a workflow artifact; the signed APK is then
attached to the GitHub Release as `RozKhata-Android-<version>.apk`,
which is what the in-app update check looks for.

## Copyright

© 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
Brand names and logos belong to their owners.
