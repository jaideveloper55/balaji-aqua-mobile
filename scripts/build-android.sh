#!/bin/bash
# Builds the live APK, signed with the owner's key.
# The key stays outside the project: ~/balaji-aqua-keys (never commit it).
set -euo pipefail

KEYS="${BALAJI_KEYS:-$HOME/balaji-aqua-keys}"
SDK="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
cd "$(dirname "$0")/../android"

if [ ! -f "$KEYS/release.keystore" ] || [ ! -f "$KEYS/password.txt" ]; then
  echo "Signing key not found in $KEYS"
  exit 1
fi
PASSWORD="$(cat "$KEYS/password.txt")"

SIGNING=(
  "-Pandroid.injected.signing.store.file=$KEYS/release.keystore"
  "-Pandroid.injected.signing.store.password=$PASSWORD"
  "-Pandroid.injected.signing.key.alias=balaji-aqua"
  "-Pandroid.injected.signing.key.password=$PASSWORD"
)
# Tasks can be passed in; the default is a fresh live build
if [ $# -eq 0 ]; then
  set -- :app:createBundleReleaseJsAndAssets --rerun :app:assembleRelease
fi
ANDROID_HOME="$SDK" ./gradlew "$@" "${SIGNING[@]}" \
  -PreactNativeArchitectures=arm64-v8a --max-workers=3 --no-daemon

APK=app/build/outputs/apk/release/app-release.apk
if [ -f "$APK" ]; then
  SIGNER="$(ls "$SDK"/build-tools/*/apksigner | tail -1)"
  if "$SIGNER" verify --print-certs "$APK" | grep "certificate DN" | grep -q "CN=Balaji Aqua"; then
    cp "$APK" "$HOME/Desktop/Balaji-Aqua.apk"
    echo "READY: ~/Desktop/Balaji-Aqua.apk (signed with your key)"
  else
    echo "WRONG KEY: do not share this APK"
    exit 1
  fi
fi
