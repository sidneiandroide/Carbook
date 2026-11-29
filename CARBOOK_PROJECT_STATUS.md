# CarBook — project status

Updated: 2026-11-29 (America/Sao_Paulo). Read this file before continuing; do not restart the project.

## Current milestone: REV007 signing

- User reports REV006 installed and working on Samsung. Never uninstall or clear its data.
- REV007 source: commit f61871169d2c4a48f3e0a5f3ae4f47e91813d201.
- Successful build and emulator tests: https://github.com/sidneiandroide/Carbook/actions/runs/46291048686 (job 141434510040).
- That run published an unsigned release because signing was optional. The downloaded release has now been signed privately using the existing permanent key; no application source was changed for this delivery.
- Delivered filename: CarBook_REV007.apk, 148164 bytes.
- APK SHA-256: d1c8dc5d5feb034ab039442e46632e600745f54fa614e5ae2aaa7e8c96ab5fb8.
- Public signer certificate SHA-256 (same in verified REV006 and REV007 APKs): ace33ee2a85237065506a5aaa3e7d63734e82d8ee3c3e1c31ebb4c3e32fe0c54.
- Both APKs verified with apksigner: v2 and v3 signatures valid, one signer. Package br.carbook.app unchanged; versionCode 6 -> 7, versionName 0.0.6 -> 0.0.7.
- Signing material is kept privately outside this repository. Never commit the key, password, base64 key, or private ZIP.

## Changes in this milestone

- Mandatory CI signing script tools/sign_release.sh fails on missing Secrets, wrong password, unexpected signer or package, or invalid APK/alignment.
- Workflow publishes ONLY signed release APK and SHA-256 checksum, AFTER emulator tests succeed. No unsigned or debug APKs in the user artifact.
- CI requires existing Secrets CARBOOK_KEYSTORE_BASE64 and CARBOOK_STORE_PASSWORD; alias carbook. Secret values are never documented.
- Existing REV007 native layout applies system bar, cutout and keyboard insets; orientation remains portrait. Visual design and 3D icons unchanged.
- Expanded ignore rules to protect private signing artifacts.

## Tests actually executed

- Existing GitHub run: CARBOOK_TEST_OK: write and CARBOOK_TEST_OK: read, Android API 35 emulator. Navigation, odometer/service/profile forms, image loading, portrait and persistence after replacing the debug APK passed.
- Important limit: those emulator tests replace a debug APK with the same debug APK. They do NOT prove a signed REV006 -> REV007 upgrade on a physical Samsung.
- Locally verified actual REV006 and signed REV007 certificates and package/version metadata, APK ZIP integrity and REV007 zip alignment.
- Signing script tested with actual permanent key: successful signing and checksum output. Missing Secrets and wrong password fail without producing output. Bash syntax, workflow YAML parse and git diff whitespace check passed.
- No physical-device test performed. User must confirm installation over REV006, records preserved and top/bottom layout correct before REV008 development.

## Blockers and immediate next steps

1. GitHub integration has repository read/write/admin access, but does not expose Secrets management. Work browser was signed out. Authenticate in Work browser, then configure the two Secrets privately and verify only their names in GitHub settings. Never ask the user to paste their GitHub password in chat.
2. Run the updated workflow after Secrets are configured. Until then it intentionally fails closed; this does not affect the locally signed REV007 APK already delivered.
3. Confirm REV007 update on the user's Samsung without uninstalling. Export an existing manual backup first when available.
4. Only after update validation, implement REV008. Do not describe REV007 as fully signed-CI-validated until step 2 passes.

## Permanent identity/data rules

- applicationId/namespace: br.carbook.app.
- WebView URL: file:///android_asset/index.html.
- State key: motorlife001; localStorage remains a compatibility mirror. Existing native code also saves synchronously to SharedPreferences carbook-data/motorlife001; native state takes precedence on startup. Preserve BOTH stores and migration behavior.
- Always reuse permanent signing key; increase versionCode for future releases.
- Preserve GT7-inspired premium design, compact portrait UI, existing functions and 3D icons.
- Every revision must deliver a signed validated APK, not just HTML/source.
- Commit progress, changes, tests, pending items and next steps here each session. No credentials.

## REV008 requirements (not implemented)

Single user: remove family area and individual login; no Firebase or multi-user sync. Keep offline operation and local storage. Preserve existing data during migration, including records with older profile/family references.

Backup: configurable recipient/time (default preference 03:00 local), automatic only when state changes, complete recovery file preferably encrypted, secure provider authorization without hardcoded passwords, Android-compatible background execution, connectivity retry, success timestamp, manual backup and complete file restoration. Validate data/schema/integrity; prevent duplicate restoration. Add pre-update safety snapshot where technically possible. Recovery must work after loss/replacement/format/uninstall, so recovery credentials cannot depend exclusively on Android Keystore on the lost phone.

Implementation decisions still needed: mail provider/OAuth configuration and a user-controlled recovery passphrase or equivalent. Android background scheduling may run later than the requested time; do not promise exact 03:00 execution. Do not use a chat automation as a substitute for an Android backup worker. Sending mailbox authorization is distinct from individual CarBook login.

## REV009 plan (not implemented)

In-app version check, APK download and Android-controlled installation confirmation. Verify published version/package/signature/checksum and preserve identity/data. No automatic silent installation.
