# RozKhata Desktop

**Roz ka hisaab, saaf nazar.** The Windows desktop app for RozKhata, by
**Muhammad Talha**.

Cash and online accounts, mess, subscriptions with brand logos,
calendar, reports with real charts, loans (money I took / money I gave),
colour customisation, backup and restore. Manual entry; the app does not connect to your bank.

## Install

Download `RozKhata-Setup-<version>.exe` from
[Releases](https://github.com/talhafaisal92nutech/RozKhata/releases) and run
it. It installs for your user only, puts a RozKhata shortcut on the desktop,
and keeps your ledger on your computer
(`%APPDATA%\RozKhata\ledger.json`). Uninstalling does not delete the ledger.

The installer is not code-signed yet, so Windows SmartScreen may warn the
first time: choose **More info → Run anyway**.

## Auto-update

The installed app checks GitHub Releases on start and every few hours.
When a newer version is published it downloads in the background and asks
before restarting to finish the update. Your ledger is never touched by an
update.

## Sync: one ledger everywhere

The ledger can sync through your own **private** GitHub repository, so an
entry added on the desktop and an entry added for you elsewhere land in the
same hisaab:

1. Create a **private** repository, for example `RozKhata-Data`. Never put
   your ledger in a public repo.
2. Create a fine-grained GitHub token with **Contents: read and write** on
   that one repository only.
3. In the app: **RozKhata menu → Sync setup**, paste owner, repo and token.
   The token is stored encrypted on your computer.

The app then keeps `ledger.json` in that private repo in step with the
local file: it pulls on open and every minute, pushes a couple of seconds
after every save, merges by entry id, and carries deletions as tombstone
ids so nothing deleted on one side comes back from the other. Offline, the
local ledger keeps working and sync catches up later.

## Build from source

```bash
cd desktop
npm install
npm run dist:win        # NSIS installer + portable exe (Windows)
npm run release:win     # build and publish to GitHub Releases
```

Releases are normally built by the `Release RozKhata Desktop` GitHub
Actions workflow on a Windows runner. Bump `version` in
`desktop/package.json` for every release, and create the matching
`v<version>` tag on GitHub before pushing the bump — the publisher
uploads to a published release, which needs the tag to exist first,
otherwise `latest.yml` (the auto-update file) fails to upload. If that
happens, run the workflow once more: the tag and release exist by then,
so the second run uploads `latest.yml` alongside the installer.

Version 1.0.4 is simple and in easy English: loans are "Money I took" and
"Money I gave", a loan returned the same day shows settled by itself,
mess meals only add up during the month and are paid at the start of
next month (taken out once, when paid), and extra screens were removed.
Version 1.0.3 made the Cash or Online choice required when adding an
entry. Version 1.0.2 added the opening splash.

## Copyright

© 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
See [LICENSE](LICENSE). Brand names and logos belong to their owners.


