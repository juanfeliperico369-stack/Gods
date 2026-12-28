#!/usr/bin/env bash
# Paquete para Google Play (AAB) con compras y anuncios. Sale en dist/play/. Pasos y cuentas: docs/PUBLICAR.md
# Variables: ANDROID_HOME (con platforms/android-36 y build-tools/36.0.0), GOTG_KS y GOTG_KS_PASS (la llave del titular).
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); P=$R/android/play
export GOTG_VERSION=$(node -p "require('$R/package.json').version") GOTG_CODE=$(node -p "const [a,b,c]=require('$R/package.json').version.split('.').map(Number);a*10000+b*100+c")   # cada envío a Play necesita un CODE más alto que el anterior
: "${ANDROID_HOME:?Falta ANDROID_HOME}"; : "${GOTG_KS:?Falta GOTG_KS}"; : "${GOTG_KS_PASS:?Falta GOTG_KS_PASS}"
B=$R/dist/play; mkdir -p "$B/juego"; export GOTG_ASSETS=$B/juego
node "$R/tools/construir.mjs" normal; cp "$R/dist/GodOfTheGods-normal.html" "$B/juego/index.html"
gradle -p "$P" --no-daemon --console=plain --project-cache-dir "$B/cache" ${GRADLE_EXTRA:-} bundleRelease lintVitalRelease
SUF=""; grep -q '^admob.app=ca-app-pub-3940256099942544' "$P/tienda.properties" && SUF="-anuncios-de-prueba"
cp "$P/build/outputs/bundle/release/"*.aab "$B/GodOfTheGods-$GOTG_VERSION-play$SUF.aab"
[ -z "$SUF" ] || echo "OJO: lleva los códigos de anuncios DE PRUEBA de Google. Sirve para la prueba interna, no para publicar."
ls -la "$B"/*.aab
