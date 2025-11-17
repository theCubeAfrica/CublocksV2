#!/bin/bash
set -e

SRC="$(realpath ../src/assets/icon/cubeicon.svg)"
OUT_ICO=cubeicon.ico
TMP_ICO=tmp
HIGHRES_PNG="$TMP_ICO/base_1024.png"

ICO_SIZES="16 20 24 30 32 36 40 48 60 64 72 80 96 128 256 512"

# === VERIFY SVG ===
if [ ! -f "$SRC" ]; then
    echo "ERROR: SVG not found: $SRC"
    exit 1
fi
echo "Using SVG: $SRC"

# === OPTIMIZE ===
if command -v optipng >/dev/null 2>&1; then
    echo "optipng found - optimizing PNGs"
    optimize() { [ -f "$1" ] && optipng -o7 -strip all -quiet "$1"; }
else
    echo "optipng not available - skipping optimization"
    optimize() { [ -f "$1" ] && echo "Not optimizing: $1"; }
fi

# === PRE-RENDER HIGH-RES PNG ===
echo "Pre-rendering 1024x1024 @ 300 DPI..."
rm -rf "$TMP_ICO" && mkdir -p "$TMP_ICO"
magick "$SRC" -density 300 -resize 1024x1024 -background none -gravity center -extent 1024x1024 "$HIGHRES_PNG"

# === GENERATE ALL SIZES WITH LANCZOS (SHARP) ===
echo "Generating sharp PNGs..."
for size in $ICO_SIZES; do
    dst="$TMP_ICO/icon_${size}x${size}.png"
    
    # Use Lanczos for sharp downscaling
    magick "$HIGHRES_PNG" \
        -filter Lanczos \
        -resize "${size}x${size}!" \
        -unsharp 0.5x0.5+0.5+0.008 \
        "$dst"
    
    optimize "$dst"
done

# === BUILD .ICO WITH AUTO-RESIZE ===
echo "Building crisp .ico..."
magick "$TMP_ICO"/icon_*.png \
    -define icon:auto-resize=256,128,96,64,48,40,32,24,20,16 \
    -colors 256 \
    -background none \
    "$OUT_ICO"

echo "Generated: $OUT_ICO (CRISP!)"

# === APPX ASSETS (SHARP) ===
echo "Generating Appx assets..."
rm -rf appx && mkdir -p appx

magick "$HIGHRES_PNG" -filter Lanczos -resize 44x44!  appx/Square44x44Logo.png
magick "$HIGHRES_PNG" -filter Lanczos -resize 50x50!  appx/StoreLogo.png
magick "$HIGHRES_PNG" -filter Lanczos -resize 150x150! appx/Square150x150Logo.png
magick "$HIGHRES_PNG" -filter Lanczos -resize 310x150! appx/Wide310x150Logo.png

for f in appx/*.png; do optimize "$f"; done

echo "Generated Appx assets"

echo "All done! Icons are SHARP at all sizes!"