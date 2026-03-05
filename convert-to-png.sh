#!/bin/bash
# Convert all SVGs to 512x512 PNGs using ImageMagick 7
set -e

SVG_DIR="$(dirname "$0")/output"
PNG_DIR="$SVG_DIR/png"
mkdir -p "$PNG_DIR"
mkdir -p "$PNG_DIR/originals"

count=0

# Convert main SVGs
for svg in "$SVG_DIR"/*.svg; do
  [ -f "$svg" ] || continue
  base=$(basename "$svg" .svg)
  magick -background none "$svg" -resize 512x512 "$PNG_DIR/${base}.png"
  echo "  ${base}.svg -> ${base}.png"
  count=$((count + 1))
done

# Convert originals
for svg in "$SVG_DIR/originals"/*.svg; do
  [ -f "$svg" ] || continue
  base=$(basename "$svg" .svg)
  magick -background none "$svg" -resize 512x512 "$PNG_DIR/originals/${base}.png"
  echo "  originals/${base}.svg -> originals/${base}.png"
  count=$((count + 1))
done

echo ""
echo "Done — $count PNGs in $PNG_DIR/"
