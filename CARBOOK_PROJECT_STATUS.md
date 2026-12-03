# REV011 delivered — 2026-12-03

- Main total now includes financing through an explicitly labeled original-contract scenario while effective early-settlement outlay is unknown; an entered effective total replaces that scenario. No acquisition or interest double counting.
- Added ANP/SP monthly gasoline reconstruction, editable liters/range/odometer/date, annual breakdown, explicit source gaps and existing-expense month/range suppression. Used-car FIPE reference is clearly distinguished from zero-kilometer purchase; exact official August 2012 zero-kilometer quotation remains unverified. See docs/REV011.md.
- Private defaults/photo stay outside public source. Schema/versionCode 11, package/origin/key unchanged; pre-migration snapshot marker advanced.
- Final private APK: CarBook_REV011.apk, 398020 bytes; SHA-256 `6fb5e9885dfc3dcf435bc5f6949869184dea61f0613bb762315dbe1f98b6d108`. Permanent certificate matches prior releases; v2/v3 signature, single signer, alignment, ZIP integrity and packaged HTML equality verified.
- Four browser suites passed against both private and generic builds. Migration from ACTUAL REV010 packaged HTML retained photo/odometer/custom data and did not recreate a deleted service. Local release/debug/instrumentation compilation and release lint passed. Lint identified an existing API-27-only navigation-bar resource in the API-26 base theme; it is now correctly scoped to values-v27. No physical Samsung update or new native emulator run was performed locally.
- Source publication triggers CI; completion is not claimed here. GitHub signing Secrets remain unavailable as in REV010; the delivered APK is signed locally with the permanent key. Export an external backup and install over the existing app, without uninstalling.

# REV010 delivered — 2026-12-03

- Final private APK: CarBook_REV010.apk, 393924 bytes; SHA-256 `513ab4a010f7a9617c8324e21af0caaf1015570f2f61aeea0d18f59054e45c6e`.
- Package br.carbook.app, versionCode 10/versionName 0.0.10. Signed locally using the permanent key; v2/v3 signature, single expected signer, ZIP integrity/alignment and packaged source equality verified.
- Added lifetime partial total, annual IPVA/insurance reconstruction, per-year replacement/provenance/exclusion and effective early-settlement accounting. Original contract total is never assumed to have been paid. See docs/REV010.md for methods and limitations.
- New private insurance/settlement defaults injected only through CARBOOK_PRIVATE_PROFILE. Profile/photo/signing material/personalized APK remain excluded from public repository and artifacts.
- Local release/debug/instrumentation compilation and release lint passed. Legacy, REV009 and REV010 browser suites passed with personalized and generic builds. Browser migration using the ACTUAL REV009 packaged HTML retained a user-added service, odometer, custom fields and the same photo while applying the new financial settings. No physical Samsung upgrade test was performed here.
- GitHub implementation commit: 4a92ab5af826785e195a00820e38f82e87698608. Browser CI 47073426320 PASSED all three suites. Android CI 47073426450 compiled and PASSED emulator navigation/forms/portrait, encrypted backup and storage-replacement tests (CARBOOK_TEST_OK write/read). Overall CI is red solely because mandatory signing reports missing CARBOOK_KEYSTORE_BASE64; no unsigned artifact was published. Private CI signing Secrets remain unavailable; local signed APK is the delivered artifact, never an unsigned CI build.
- External email OAuth and public-generic update Release channel remain pending, as in REV009. User should export external backup, then install OVER the existing app; never uninstall/clear data.

## Continuation

Keep the source in GitHub and the personalized APK private. Preserve effective settlement data when changing the original contract. If actual total paid (including early settlement) is supplied later, replace the purchase-price basis; do not add it a second time. Annual existing category entries suppress synthetic estimates, including covered multi-year ranges; partial installments require the user to complete actual entries. Source data remain estimates, not proof of service or tax payment.

# REV009 delivered — 2026-12-02

- Final private APK: CarBook_REV009.apk, 389828 bytes; SHA-256 `1140dbd5c4c984cb80080e55ec87e5fd2134e28fb3878606bb8c7ddebd3b8baf`.
- Package br.carbook.app, versionCode 9/versionName 0.0.9. Permanent signer SHA-256 `ace33ee2a85237065506a5aaa3e7d63734e82d8ee3c3e1c31ebb4c3e32fe0c54`, v2/v3 verified; ZIP integrity/alignment and packaged source equality verified.
- Garage photo, private acquisition/payment-plan defaults and initial purchase list are included in the private APK. They are injected with CARBOOK_GARAGE_PHOTO / CARBOOK_PRIVATE_PROFILE, kept outside public source and CI. Photo now becomes part of saved state and encrypted backups; previous custom photo retained. Never publish private build inputs, personalized APK, recovery data or receipts in public Releases.
- Purchases/installed linkage, grouped services with workshop/labor/receipt photos, monthly/annual costs, estimated/informed provenance, separate acquisition/financing and attributed 173-month FIPE reference snapshot implemented. See docs/REV009.md.
- Local release, debug and instrumentation compile succeeded with full JDK 17. Release lint passed. Two browser suites passed with both migration and purchase/service accounting, edit/delete/no-double-count, persistence and mobile layout. Extra private-build tests passed for receipt compression/restoration twice, financing excluded from use, preset totals and FIPE sequence continuity.
- GitHub source 1abc62b9ab1528b6d1e9cb74234bad89d69e49fe: browser run 46845763798 PASSED. Android run 46845763711 compiled and PASSED emulator navigation/forms/portrait/storage replacement and encrypted backup tests. Signing step failed; private GitHub signing Secrets remain unavailable. No unsigned artifact was published. Delivery was signed locally with the preserved permanent key. Final photo-in-backup adjustment was browser-tested locally; native Java is unchanged from that emulator run.
- Automatic email is NOT connected. User confirmed no Google OAuth client configured. Existing encrypted scheduled LOCAL copies (06:00, Android may defer) and manual sharing/export remain supported. No remote-send success is claimed.
- Update checker is implemented against GitHub Releases with SHA-256/package/version/certificate checks and Android installation confirmation. No public Release currently supplies the channel; an end-to-end future Release installation remains untested. Do not publish personalized builds to enable it.
- Physical Samsung upgrade has not been performed here. User should export external backup, install over existing app, and confirm records/layout. Never uninstall/clear data.

## Continuation

1. Confirm physical-device update and existing records. Preserve package, local origin, both storage mirrors and permanent signer.
2. Provider OAuth configuration/authorization and verified external email backup/recovery are still required for automatic email.
3. Configure private GitHub signing Secrets to enable signed public-generic CI; source/default assets must remain separate from personalized data. Subsequent build should retain the photo saved in state.
4. Confirm model year/version before FIPE comparison. Series source is independent fipeX, not officially verified; no invented gaps or forecasts.

# CarBook — project status

Updated: 2026-12-01 (America/Sao_Paulo). Resume this milestone; do not restart.

## REV008 delivered — signed local release, CI signing pending

- REV008 built and signed with the existing permanent key. APK delivered as CarBook_REV008.apk; 164548 bytes.
- Package br.carbook.app, local URL/storage keys, permanent signing certificate retained. Version code 8.
- Added offline maintenance research guide with online links, opt-in km/date rules and due indicators. Provisional engine-specific intervals require confirmation; no fabricated wear replacement deadlines. Estimated costs/inspections do not reset replacement dates.
- Removed family/profile UI; retained legacy fields during additive migration. No login, Firebase or multi-user synchronization.
- Added acquisition details, expense history, explicit estimated/informed/confirmed provenance, fuel estimation, editable service records and category totals. No historical financial amounts invented.
- Corrected duplicate system-bar inset handling and compacted portrait layout while retaining original car image and 3D assets.
- Implemented password-encrypted full backup (PBKDF2-HMAC-SHA256 + AES-GCM), Android Keystore protection for the locally stored recovery password, configurable local daily JobScheduler default 06:00, skip unchanged state, native pre-update/pre-restore safety snapshots and validated replacement restore.
- IMPORTANT: automatic EMAIL delivery is NOT implemented. Sharing opens the chosen email app and requires Send. UI explicitly states this; no success timestamp is fabricated. Local automatic copies do not survive uninstall. Export/email the encrypted file and retain recovery password separately.
- Email OAuth authorization, connectivity retries and confirmed remote delivery remain pending. Android may defer background work. Notifications outside the app and in-app APK updater also remain pending.
- CI signing stays mandatory; moved signing after emulator validation so missing Secrets do not prevent tests. No unsigned user artifact is published.
- Full JDK 17 resolved the host missing-jlink problem; local release/debug/instrumentation builds completed successfully.
- GitHub private signing Secrets remain unconfirmed. No signing material or recovery passwords are stored in this repo.

## REV008 validation results and exact continuation point

Release SHA-256: `163e9618d7df554068dec3fbf64a58639d394747b4bf50d8cb8445c8a0cd30db`.
- Release package `br.carbook.app`, versionCode 8 / versionName 0.0.8, minSdk 26, targetSdk 35. Verified v2/v3 signatures, one signer, zip alignment and ZIP integrity. The packaged index.html exactly matches generated source.
- Compared actual REV006, REV007 and REV008 APK signer fingerprints: all match `ace33ee2a85237065506a5aaa3e7d63734e82d8ee3c3e32fe0c54`.
- Android run https://github.com/sidneiandroide/Carbook/actions/runs/46785860242: compilation and emulator tests succeeded (`CARBOOK_TEST_OK: write` and `read`). Includes AES-GCM roundtrip, rejection of wrong password and tampering, Keystore setup, scheduled-job existence and skipping unchanged state, plus navigation/forms/image/portrait/persistence.
- That overall run is RED because the later mandatory signing step reports missing CARBOOK_KEYSTORE_BASE64. No unsigned APK was published. The user APK was signed locally using the same existing private key.
- Browser run https://github.com/sidneiandroide/Carbook/actions/runs/46786007496 passed: legacy migration, offline navigation, bottom-menu placement, guide search, rule creation, km/time expiry, leap/month boundaries, estimates and inspections not resetting replacement deadlines, costs by acquisition period, editing estimates, duplicate-ID rejection and restoring the same backup twice without duplicated records.
- Browser screenshot visually inspected at 384 x 780: original vehicle image/3D icons preserved, all nine system tiles visible, no band below the app menu. This is not a physical Samsung system-bar screenshot.
- Syntax checks passed for bundled JavaScript and signing shell; git diff whitespace check passed.

Limitations / next steps:
1. Ask user to install REV008 OVER the existing app (never uninstall/clear data), after exporting the current manual JSON backup. Confirm Samsung geometry, old records and manual export/restore. Emulator replacement test uses debug APKs; a signed REV006 -> REV008 installation on a physical Samsung has not been executed here.
2. Configure GitHub Secrets through authenticated Work browser. Browser currently signed out; repository integration cannot manage Secrets. Existing local key is preserved privately. Do not regenerate it. Re-run signed CI after configuration.
3. Automatic remote email backup remains unimplemented. Choose/configure mail-provider OAuth, authorize sending, add network retry and verified delivery timestamp, and test real restore on another device. Never present local-only copies as protection against uninstall/loss.
4. Add Android maintenance notifications and REV009 updater after the above. Current due indicators appear inside the app only; odometer is manual.
5. Validate exact motor/year factory tables before adopting definitive intervals. Offline content is a researched guide, not a bundled official 2012 owner's-manual PDF.
6. User can enter acquisition date/km/price and historical expenses in REV008. Estimate ranges/date precision per expense and monthly analytics remain future enhancements; no unknown costs were invented.

Source implementation: `21661b0feb11f2b46ee0a9c6797abd834c95dac1`; browser test update: `8815e9b8be668268a06a51de10d3663b6d9ba125`. Subsequent documentation-only commits do not change APK bytes.

## Previous milestone record (historical)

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

Backup: configurable recipient/time (default preference 06:00 local), automatic only when state changes, complete recovery file preferably encrypted, secure provider authorization without hardcoded passwords, Android-compatible background execution, connectivity retry, success timestamp, manual backup and complete file restoration. Validate data/schema/integrity; prevent duplicate restoration. Add pre-update safety snapshot where technically possible. Recovery must work after loss/replacement/format/uninstall, so recovery credentials cannot depend exclusively on Android Keystore on the lost phone.

Implementation decisions still needed: mail provider/OAuth configuration and a user-controlled recovery passphrase or equivalent. Android background scheduling may run later than the requested time; do not promise exact 06:00 execution. Do not use a chat automation as a substitute for an Android backup worker. Sending mailbox authorization is distinct from individual CarBook login.

## REV009 plan (not implemented)

In-app version check, APK download and Android-controlled installation confirmation. Verify published version/package/signature/checksum and preserve identity/data. No automatic silent installation.

## User feedback and scope update — 2026-11-29

- Samsung screenshot shows REV007 running, but an excessive empty band remains between the app navigation and Android navigation bar. Fix before declaring layout validation complete. Investigate native padding plus WebView/CSS safe-area double application; do not remove Android system-bar protection blindly. Data preservation has not yet been explicitly confirmed.
- Default daily BACKUP time changed by user from 03:00 to 06:00 local. This is the backup schedule, not silent APK updates. Backup is still NOT implemented in installed REV007.
- Add a detailed vehicle manual/maintenance area for the Brazilian Fox Rock in Rio 2012 1.6. Expose online sources when connected and retain the validated maintenance information locally so it remains available offline. Do not promise permanent availability of a third-party website.
- User requests oil/filter, engine-air filter, cabin/AC filter, fuel filter, timing belt/tensioner, accessory belt, brake pads/discs/shoes/fluid, ignition, cooling, suspension, tires and all other applicable service items.
- Each item needs: replacement versus inspection, distance AND time where documented (whichever first), normal/severe-use distinctions, applicability, source/page, last service date/odometer, next due date/odometer and remaining distance/time. Unknown service history must remain unknown, not be treated as a recent service. Inspection must not reset a replacement interval.
- Wear-based items such as brake pads must not receive invented fixed replacement mileage. Record inspections and replacement criteria separately.
- Links/remote documentation must open outside the privileged local WebView; never expose CarBookAndroid bridge to external pages.

### Manual research, 2026-11-29
- Official VW manual portal checked: https://www.vw.com.br/pt/servicos-e-acessorios/servicos-e-produtos/manuais-e-garantia/manuais.html . Fox downloads listed 2015–2022, not 2012. Do not label a newer manual as the 2012 manual.
- Official Fox 1.6 technical sheet: https://vw-digital-cdn-br.itd.vw.com.br/assets/newsroom-cdn-br-ps/Fox%201.6l.PDF . Dated February 2013; lists oil/revision 10,000 km or 6 months. Corroborating period source, NOT final proof for every 2012 service interval.
- Located reproduction of VW workshop maintenance document Caixa 4 / Caderno 43.1 / edition 04.2011, with explicit model-year-2012 service sections: https://pdfcoffee.com/fox-2010-manual-de-manutenao-042011-66-pdf-free.html . Third-party hosting and text extraction need verification against original PDF tables before populating definitive app intervals. It covers multiple engines/model years; do not mix their schedules.
- Research remains in progress; no maintenance database/manual feature has been released. Validate model year/motor applicability and distinguish factory recommendations from optional preventive mechanic recommendations.

## Research and lifetime ownership costs — 2026-11-29

Completed this stage:
- Published docs/GUIA_FOX_2012_MANUTENCAO_E_CUSTOS.md with linked sources and clearly provisional model-specific intervals. Research covers the VW workshop document, Novo Fox Clube, firsthand workshop reporting, NGK, Bosch, Continental and Fras-le.
- Created a downloadable PDF of the same guide for offline consultation. Four pages rendered and visually reviewed. This is supporting documentation, NOT an APK release or enabled notification feature.
- VW workshop extract identifies model-year-2012 CCRA belt/tensioner candidate 120,000 km/54 months. Preserve source applicability and provisional status; do not import a generic 60,000 km interval from a forum as a factory rule. Manufacturer part guidance is separate from VW schedules.
- New requirement: reconstruct ownership costs since acquisition, then maintain detailed ongoing tracking.
- User will provide purchase date, purchase odometer, purchase price/payment terms and recalled expenses. No personal historical totals have been calculated or inserted.
- Record proven/informed/estimated cost provenance, date precision, estimate bounds and assumptions. Purchase versus operating cost separate. Avoid counting financed principal twice and replacing estimates with actuals twice.
- Estimated expense history must NEVER imply that a safety-critical service was actually performed or reset maintenance due dates.
- Calculate cost/km only with valid purchase/current odometers and same cost/date scope. Historical fuel estimate requires distance, consumption, fuel and period price assumptions.
- Do not commit personal receipts, financial history or app backups to this public repo.

Remaining:
- Validate original maintenance tables and exact engine/year applicability before definitive automatic alerts.
- Integrate an offline maintenance guide and safe online source links into the APK; Android notifications and schedule still unimplemented.
- Correct bottom spacing; preserve data; complete private CI signing setup and validate a signed release.
- Collect purchase inputs and historical costs; reconstruct estimates transparently. Backup default remains 06:00 local.
