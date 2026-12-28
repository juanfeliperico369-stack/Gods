#!/usr/bin/env bash
# Arma God Of The Gods para Windows, Mac (Intel y Apple) y Linux con Go. Dos librerías libres, fijadas en escritorio/go.sum.
#   bash tools/escritorio.sh          → edición normal (descargas gratis de la página)
#   bash tools/escritorio.sh pago     → edición de pago (Steam, Epic, Microsoft, Amazon): todo abierto y sin anuncios
# RSRC (opcional): programa github.com/akavel/rsrc, para ponerle el ícono al .exe.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); cd "$R"
ED=${1:-normal}; V=$(node -p "require('./package.json').version"); S=$([ "$ED" = pago ] && echo "-Completo" || echo "")
D=dist/escritorio$S; rm -rf "$D"; mkdir -p "$D/obra"; cp escritorio/go.mod escritorio/go.sum escritorio/*.go "$D/obra/"
C=$([ "$ED" = pago ] && echo pago || echo web); node tools/construir.mjs $C; cp "dist/GodOfTheGods$([ "$C" = pago ] && echo -pago || true).html" "$D/obra/index.html"
python3 tools/iconos_escritorio.py web "$D/obra"
export CGO_ENABLED=0; G="go build -trimpath -buildvcs=false"
cd "$D/obra"
if [ -n "${RSRC:-}" ]; then "$RSRC" -ico gotg.ico -o gotg_windows_amd64.syso; fi
GOOS=windows GOARCH=amd64 $G -ldflags "-s -w -H windowsgui" -o w/GodOfTheGods.exe .
GOOS=darwin GOARCH=amd64 $G -ldflags "-s -w" -o m-amd64 . ; GOOS=darwin GOARCH=arm64 $G -ldflags "-s -w" -o m-arm64 .
GOOS=linux GOARCH=amd64 $G -ldflags "-s -w" -o GodOfTheGods-l .
# Windows: un solo programa
cp "$R/docs/legal/LICENCIAS-PC.txt" w/LICENCIAS.txt
(cd w && zip -q9 "../../GodOfTheGods$S-$V-Windows.zip" GodOfTheGods.exe LICENCIAS.txt)
# Mac: aplicación universal
A="God Of The Gods.app/Contents"; mkdir -p "$A/MacOS" "$A/Resources"
python3 "$R/tools/iconos_escritorio.py" --universal m-amd64 m-arm64 "$A/MacOS/GodOfTheGods"; chmod +x "$A/MacOS/GodOfTheGods"; cp gotg.icns "$R/docs/legal/LICENCIAS-PC.txt" "$A/Resources/"
cat > "$A/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>God Of The Gods</string><key>CFBundleDisplayName</key><string>God Of The Gods</string>
<key>CFBundleIdentifier</key><string>com.infinitetree.godofthegods</string><key>CFBundleExecutable</key><string>GodOfTheGods</string>
<key>CFBundleIconFile</key><string>gotg</string><key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>$V</string><key>CFBundleVersion</key><string>$V</string>
<key>LSMinimumSystemVersion</key><string>11.0</string><key>LSApplicationCategoryType</key><string>public.app-category.action-games</string>
<key>NSHumanReadableCopyright</key><string>© 2026 OneZero · Infinite Tree</string>
</dict></plist>
P
zip -qry9 "../GodOfTheGods$S-$V-Mac.zip" "God Of The Gods.app"
# Linux: programa, ícono e instalador del acceso directo
mkdir -p GodOfTheGods; cp GodOfTheGods-l GodOfTheGods/GodOfTheGods; cp "$R/docs/legal/LICENCIAS-PC.txt" GodOfTheGods/LICENCIAS.txt; cp "$R/web/icon-512.png" GodOfTheGods/god-of-the-gods.png
cat > GodOfTheGods/instalar.sh <<'P'
#!/bin/sh
# Pone God Of The Gods en el menú de aplicaciones (solo para tu usuario). No necesita permisos de administrador.
set -e
A=$(cd "$(dirname "$0")" && pwd); D="${XDG_DATA_HOME:-$HOME/.local/share}"
mkdir -p "$D/god-of-the-gods" "$D/applications"
cp "$A/GodOfTheGods" "$A/god-of-the-gods.png" "$D/god-of-the-gods/"; chmod +x "$D/god-of-the-gods/GodOfTheGods"
printf '[Desktop Entry]\nType=Application\nName=God Of The Gods\nExec="%s"\nIcon=%s\nCategories=Game;ActionGame;\nStartupWMClass=GodOfTheGods\n' "$D/god-of-the-gods/GodOfTheGods" "$D/god-of-the-gods/god-of-the-gods.png" > "$D/applications/god-of-the-gods.desktop"
echo "Listo: busca God Of The Gods en tu menú."
P
chmod +x GodOfTheGods/GodOfTheGods GodOfTheGods/instalar.sh
tar -czf "../GodOfTheGods$S-$V-Linux.tar.gz" GodOfTheGods
cd "$R"; rm -rf "$D/obra"; ls -la "$D"
