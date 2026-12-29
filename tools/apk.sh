#!/usr/bin/env bash
# APK de descarga directa, sin Gradle: aapt2 + javac + d8 + zipalign + apksigner.
#   bash tools/apk.sh web    → la gratis de la página (todo abierto)      bash tools/apk.sh pago → Amazon (mismo juego, otro paquete)
# Variables: ANDROID_BT (build-tools), ANDROID_JAR (android.jar 35), GOTG_KS (llave .jks, NUNCA en el repositorio) y GOTG_KS_PASS.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); BT=${ANDROID_BT:?Falta ANDROID_BT}; JAR=${ANDROID_JAR:?Falta ANDROID_JAR}; KS=${GOTG_KS:?Falta GOTG_KS}; : "${GOTG_KS_PASS:?Falta GOTG_KS_PASS}"
C=${1:-web}; V=$(node -p "require('$R/package.json').version"); IFS=. read -r a b c <<< "$V"; CODE=$((a*10000+b*100+c)); PKG=com.infinitetree.godofthegods; SUF=""; F=GodOfTheGods.html
if [ "$C" = pago ]; then PKG=$PKG.completo; SUF=-Completo; F=GodOfTheGods-pago.html; fi
B=$R/dist/apk$SUF; rm -rf "$B"; mkdir -p "$B/gen" "$B/classes" "$B/dex" "$B/assets"; node "$R/tools/construir.mjs" "$C"; cp "$R/dist/$F" "$B/assets/index.html"
"$BT/aapt2" compile --dir "$R/android/res" -o "$B/res.zip"
"$BT/aapt2" link -o "$B/base.apk" -I "$JAR" --manifest "$R/android/AndroidManifest.xml" --rename-manifest-package "$PKG" --java "$B/gen" --min-sdk-version 24 --target-sdk-version 35 --version-code $CODE --version-name "$V" -A "$B/assets" "$B/res.zip" --auto-add-overlay
javac --release 11 -encoding UTF-8 -nowarn -cp "$JAR" -d "$B/classes" $(find "$R/android/java" "$B/gen" -name '*.java')
"$BT/d8" --release --min-api 24 --lib "$JAR" --output "$B/dex" $(find "$B/classes" -name '*.class')
(cd "$B/dex" && zip -q -j "$B/base.apk" classes.dex); "$BT/zipalign" -f 4 "$B/base.apk" "$B/alineada.apk"
"$BT/apksigner" sign --ks "$KS" --ks-pass env:GOTG_KS_PASS --ks-key-alias "${GOTG_KS_ALIAS:-godofthegods}" --out "$R/dist/GodOfTheGods$SUF-$V.apk" "$B/alineada.apk"
"$BT/apksigner" verify --verbose "$R/dist/GodOfTheGods$SUF-$V.apk" | head -3; rm -rf "$B"; ls -la "$R/dist/GodOfTheGods$SUF-$V.apk"
