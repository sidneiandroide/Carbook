# CarBook REV006 Android Edition

Native Android WebView application with the existing REV006 design and embedded assets. Package ID remains `br.carbook.app`, local origin remains `file:///android_asset/index.html`, and storage key remains `motorlife001`. Android saves each change synchronously to private SharedPreferences (carbook-data / motorlife001), keeping localStorage as a compatibility mirror. Native state takes precedence on startup. Never clear app data during updates. Install updates over the existing app, without uninstalling. Browser/HTML data is separate: export JSON in the old HTML and import it in the Android app.

`python3 tools/prepare_assets.py` preserves the source HTML and adds the native backup export bridge only to the packaged asset. Android document pickers support photos and JSON import/export. The native application runs offline, without an address bar, and uses portrait orientation with system insets.

GitHub Actions builds release and test APKs and tests navigation, profile/odometer/service forms, car image loading, and persistence across APK replacement in an Android emulator. An unsigned release artifact is available for local signing. It is not installable until signed.

The permanent signing key is privately backed up separately from this public repository. Never generate a new key for an update or commit private keys/passwords. CI optionally signs using repository secrets `CARBOOK_KEYSTORE_BASE64` (base64 of the existing PKCS12 keystore) and `CARBOOK_STORE_PASSWORD`, alias `carbook`. Without these secrets, sign the release locally with the same preserved key. Increment versionCode in app/build.gradle for future revisions.
