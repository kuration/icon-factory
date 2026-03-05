#!/usr/bin/env python3
"""Convert all SVGs in output/ to PNGs in output/png/ at 512x512."""
import os
import cairosvg

svg_dir = os.path.join(os.path.dirname(__file__), 'output')
png_dir = os.path.join(svg_dir, 'png')
os.makedirs(png_dir, exist_ok=True)

count = 0
for f in sorted(os.listdir(svg_dir)):
    if not f.endswith('.svg'):
        continue
    svg_path = os.path.join(svg_dir, f)
    png_path = os.path.join(png_dir, f.replace('.svg', '.png'))
    cairosvg.svg2png(url=svg_path, write_to=png_path, output_width=512, output_height=512)
    print(f'  {f} -> {f.replace(".svg", ".png")}')
    count += 1

# Also convert originals
orig_dir = os.path.join(svg_dir, 'originals')
if os.path.isdir(orig_dir):
    orig_png_dir = os.path.join(png_dir, 'originals')
    os.makedirs(orig_png_dir, exist_ok=True)
    for f in sorted(os.listdir(orig_dir)):
        if not f.endswith('.svg'):
            continue
        svg_path = os.path.join(orig_dir, f)
        png_path = os.path.join(orig_png_dir, f.replace('.svg', '.png'))
        cairosvg.svg2png(url=svg_path, write_to=png_path, output_width=512, output_height=512)
        print(f'  originals/{f} -> originals/{f.replace(".svg", ".png")}')
        count += 1

print(f'\nDone — {count} PNGs in {png_dir}/')
