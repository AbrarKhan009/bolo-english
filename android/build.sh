#!/usr/bin/env bash
# Build and sign the Bolo English APK without Gradle.
# Needs (Ubuntu): sudo apt-get install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk
# Signing key is NOT in this repository. The password is read from the environment (never on the command line). Set:
#   KEYSTORE=/path/release.keystore KEY_ALIAS=... KEY_PASS=... ./android/build.sh
set -euo pipefail
cd "$(dirname "$0")"
JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
: "${KEYSTORE:?set KEYSTORE}" "${KEY_ALIAS:?set KEY_ALIAS}" "${KEY_PASS:?set KEY_PASS}"
rm -rf build && mkdir -p build/obj gen ../dist
aapt package -f -m -J gen -M AndroidManifest.xml -S res -I "$JAR"
javac -source 8 -target 8 -nowarn -bootclasspath "$JAR" -classpath "$JAR" -d build/obj \
  gen/com/abrar/englishpractice/R.java src/com/abrar/englishpractice/*.java 2>&1 | grep -v -E "warning|^Picked|^Note" || true
dalvik-exchange --dex --output=build/classes.dex build/obj
aapt package -f -0 arsc -M AndroidManifest.xml -S res -A assets -I "$JAR" -F build/unsigned.apk
(cd build && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f -p 4 build/unsigned.apk build/aligned.apk
apksigner sign --ks "$KEYSTORE" --ks-key-alias "$KEY_ALIAS" --ks-pass env:KEY_PASS --key-pass env:KEY_PASS \
  --out ../dist/BoloEnglish.apk build/aligned.apk
apksigner verify ../dist/BoloEnglish.apk && echo "Built dist/BoloEnglish.apk"
