#!/usr/bin/env bash
set -euo pipefail
# Never enable shell tracing: these environment variables contain credentials.
: "${CARBOOK_KEYSTORE_BASE64:?Missing private signing keystore}"
: "${CARBOOK_STORE_PASSWORD:?Missing private signing password}"
: "${ANDROID_HOME:?Missing Android SDK}"
unsigned=${1:?Unsigned APK required}
signed=${2:?Signed APK output required}
sdk="$ANDROID_HOME/build-tools/35.0.0"
expected=ace33ee2a85237065506a5aaa3e7d63734e82d8ee3c3e1c31ebb4c3e32fe0c54
umask 077
private_dir=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/carbook-signing.XXXXXX")
trap 'rm -rf "$private_dir"' EXIT
printf '%s' "$CARBOOK_KEYSTORE_BASE64" | base64 --decode > "$private_dir/release.p12"
"$sdk/zipalign" -c -P 16 4 "$unsigned"
"$sdk/apksigner" sign --ks "$private_dir/release.p12" --ks-key-alias carbook \
  --ks-pass env:CARBOOK_STORE_PASSWORD --v4-signing-enabled false \
  --out "$private_dir/signed.apk" "$unsigned"
"$sdk/apksigner" verify --verbose --print-certs "$private_dir/signed.apk" > "$private_dir/verification.txt"
actual=$(sed -n 's/^Signer #1 certificate SHA-256 digest: //p' "$private_dir/verification.txt")
test "$actual" = "$expected" || { echo 'Signing certificate differs from REV006.' >&2; exit 1; }
grep -qx 'Number of signers: 1' "$private_dir/verification.txt"
"$sdk/aapt" dump badging "$private_dir/signed.apk" > "$private_dir/package.txt"
grep -q "^package: name='br.carbook.app' " "$private_dir/package.txt"
"$sdk/zipalign" -c -P 16 4 "$private_dir/signed.apk"
mv "$private_dir/signed.apk" "$signed"
sha256sum "$signed" > "$signed.sha256"
cat "$private_dir/verification.txt"
