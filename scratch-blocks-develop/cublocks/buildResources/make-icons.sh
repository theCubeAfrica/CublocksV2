#!/bin/bash
set -e

SRC="$(realpath ../src/assets/icon/cubeicon.svg)"
OUT_ICO=cubeicon.ico
TMP_ICO=tmp
HIGHRES_PNG="$TMP_ICO/base_1024.png"

ICO_SIZES="16 20 24 30 32 36 40 48 60 64 72 80 96 128 256 512"

# === VERIFY SVG ===
[ ! -f "$SRC" ] && { echo "ERROR: SVG not found: $SRC"; exit 1; }
echo "Using SVG: $SRC"

# === PRE-RENDER WITH ALPHA ===
echo "Pre-rendering 1024x1024 with full alpha..."
rm -rf "$TMP_ICO" && mkdir -p "$TMP_ICO"

magick "$SRC" \
    -density 300 \
    -background none \
    -alpha set \
    -resize 1024x1024 \
    -gravity center \
    -extent 1024x1024 \
    "$HIGHRES_PNG"

# === GENERATE PNGS WITH 32-BIT ALPHA ===
echo "Generating 32-bit transparent PNGs..."
for size in $ICO_SIZES; do
    dst="$TMP_ICO/icon_${size}x${size}.png"
    
    magick "$HIGHRES_PNG" \
        -filter Lanczos \
        -resize "${size}x${size}!" \
        -unsharp 0.25x0.25+0.5+0.005 \
        -alpha set \
        -background none \
        -define png:format=png32 \
        -define png:compression-level=0 \
        "$dst"
done

# === BUILD .ICO WITH TRUE 32-BIT ALPHA ===
echo "Building .ico with 32-bit alpha (TRUE TRANSPARENCY)..."
magick "$TMP_ICO"/icon_*.png \
    -alpha set \
    -background none \
    -define png:format=png32 \
    -define icon:auto-resize=256,128,96,64,48,40,32,24,20,16 \
    "$OUT_ICO"

echo "Generated: $OUT_ICO (TRUE 32-BIT TRANSPARENCY)"

# === APPX ===
echo "Generating Appx assets..."
rm -rf appx && mkdir -p appx

magick "$HIGHRES_PNG" -filter Lanczos -resize 44x44!   -background none -alpha set appx/Square44x44Logo.png
magick "$HIGHRES_PNG" -filter Lanczos -resize 50x50!   -background none -alpha set appx/StoreLogo.png
magick "$HIGHRES_PNG" -filter Lanczos -resize 150x150! -background none -alpha set appx/Square150x150Logo.png
magick "$HIGHRES_PNG" -filter Lanczos -resize 310x150! -background none -alpha set appx/Wide310x150Logo.png

echo "All done! .ico has TRUE TRANSPARENCY"