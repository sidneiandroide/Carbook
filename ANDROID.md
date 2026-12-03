# CarBook REV010 Android Edition

Native Android WebView application with the existing REV006 design and embedded assets. Package ID remains `br.carbook.app`, local origin remains `file:///android_asset/index.html`, and storage key remains `motorlife001`. Android saves each change synchronously to private SharedPreferences (carbook-data / motorlife001), keeping localStorage as a compatibility mirror. Native state takes precedence on startup. Never clear app data during updates. Install updates over the existing app, without uninstalling. Browser/HTML data is separate: export JSON in the old HTML and import it in the Android app.

`python3 tools/prepare_assets.py` preserves the source HTML and adds the native bridge and bundled web/ REV008 modules to the packaged asset. Android document pickers support photos, JSON import/export and encrypted recovery files. The native application runs offline, without an address bar, and uses portrait orientation with system insets.

GitHub Actions builds release and test APKs and tests navigation, profile/odometer/service forms, car image loading, and persistence across APK replacement in an Android emulator. Only the signed release APK is published, after the emulator tests succeed. Missing signing secrets or an unexpected certificate fail the build.

The permanent signing key is privately backed up separately from this public repository. Never generate a new key for an update or commit private keys/passwords. CI must sign using repository secrets `CARBOOK_KEYSTORE_BASE64` (base64 of the existing PKCS12 keystore) and `CARBOOK_STORE_PASSWORD`, alias `carbook`. Without these secrets, CI fails closed and publishes no APK. Authorized local signing can use the same preserved key. Increment versionCode in app/build.gradle for future revisions.

See [REV008 user guide](docs/REV008.md) and [project status](CARBOOK_PROJECT_STATUS.md) for actual validation and pending work. Automatic email sending is not enabled in REV008; only private local scheduled copies and explicit user-initiated sharing are implemented.

REV009 changes and limitations: see docs/REV009.md. Private build-time personalization uses CARBOOK_PRIVATE_PROFILE and CARBOOK_GARAGE_PHOTO; these files and personalized APKs must not enter public source or Releases.

REV010: lifetime cost estimate, annual IPVA/insurance reconstruction and early-settlement handling; see docs/REV010.md.
