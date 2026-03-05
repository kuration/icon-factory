/**
 * Kuration Icon Factory
 *
 * Generates SVG icons in the Kuration pixel-art style.
 * Each icon is composed of octagonal tiles (rectangles with 45-degree beveled corners)
 * arranged on a grid. The style matches the existing Kuration_Icons-01 through 14.
 *
 * Usage:
 *   const { createIcon, PALETTES } = require('./icon-factory');
 *   const svg = createIcon({ grid, palette: 'cyan-pink' });
 *   fs.writeFileSync('my-icon.svg', svg);
 *
 * Grid values:
 *   0 = empty (no tile)
 *   1 = dominant color (deep purple #4a0075)
 *   2 = accent color (hot pink #ff1cc1)
 *   3 = secondary accent (cyan #0dfef8 or lime #d8ff6e depending on palette)
 */

// ---------------------------------------------------------------------------
// Color Palettes (extracted from Kuration_Icons-01 through 14)
// ---------------------------------------------------------------------------

const PALETTES = {
  'cyan-pink': {
    name: 'Cyan & Pink',
    dominant: '#4a0075',   // deep purple (st2) — used for ~70-80% of tiles
    accent1: '#ff1cc1',    // hot pink (st0)
    accent2: '#0dfef8',    // cyan (st1)
  },
  'lime-pink': {
    name: 'Lime & Pink',
    dominant: '#4a0075',   // deep purple (st2)
    accent1: '#ff1cc1',    // hot pink (st1)
    accent2: '#d8ff6e',    // lime green (st0)
  },
};

// ---------------------------------------------------------------------------
// Tile geometry
// ---------------------------------------------------------------------------

/**
 * Generates the 8 polygon points for a single octagonal tile.
 *
 * Shape:
 *       (x+b, y)───────(x+w-b, y)
 *      /                           \
 *   (x, y+b)                   (x+w, y+b)
 *     │                             │
 *   (x, y+h-b)                 (x+w, y+h-b)
 *      \                           /
 *       (x+b, y+h)───(x+w-b, y+h)
 *
 * @param {number} x - Left coordinate
 * @param {number} y - Top coordinate
 * @param {number} w - Tile width
 * @param {number} h - Tile height
 * @param {number} b - Bevel (corner clip) size
 * @returns {string} SVG polygon points attribute value
 */
function tilePoints(x, y, w, h, b) {
  const pts = [
    [x + b,     y],          // top-left after bevel
    [x + w - b, y],          // top-right before bevel
    [x + w,     y + b],      // top-right after bevel
    [x + w,     y + h - b],  // bottom-right before bevel
    [x + w - b, y + h],      // bottom-right after bevel
    [x + b,     y + h],      // bottom-left before bevel
    [x,         y + h - b],  // bottom-left after bevel
    [x,         y + b],      // top-left before bevel
  ];
  return pts.map(([px, py]) => `${round(px)} ${round(py)}`).join(' ');
}

function round(n) {
  return Math.round(n * 10) / 10;
}

// ---------------------------------------------------------------------------
// SVG generation
// ---------------------------------------------------------------------------

/**
 * Creates an SVG string from a pixel grid definition.
 *
 * @param {Object} options
 * @param {number[][]} options.grid - 2D array of color codes (0=empty, 1=dominant, 2=accent1, 3=accent2)
 * @param {string} [options.palette='cyan-pink'] - Palette name from PALETTES
 * @param {Object} [options.customPalette] - Override palette: { dominant, accent1, accent2 }
 * @param {number} [options.tileSize=17] - Size of each tile in SVG units
 * @param {number} [options.bevel=1.8] - Corner bevel size
 * @param {number} [options.viewBox=512] - SVG viewBox dimension (square)
 * @param {boolean} [options.center=true] - Center the icon in the viewBox
 * @param {number} [options.padding=0] - Extra padding around the centered icon
 * @returns {string} Complete SVG markup
 */
function createIcon(options) {
  const {
    grid,
    palette: paletteName = 'cyan-pink',
    customPalette,
    tileSize = 17,
    bevel = 1.8,
    viewBox = 512,
    center = true,
    padding = 0,
  } = options;

  if (!grid || !grid.length) {
    throw new Error('Grid is required and must be a non-empty 2D array');
  }

  const palette = customPalette || PALETTES[paletteName];
  if (!palette) {
    throw new Error(`Unknown palette "${paletteName}". Available: ${Object.keys(PALETTES).join(', ')}`);
  }

  const rows = grid.length;
  const cols = Math.max(...grid.map(r => r.length));

  // Calculate raw grid dimensions
  const rawWidth = cols * tileSize;
  const rawHeight = rows * tileSize;

  // Calculate offset to center the grid in the viewBox
  let offsetX = 0;
  let offsetY = 0;
  if (center) {
    offsetX = (viewBox - rawWidth) / 2 + padding / 2;
    offsetY = (viewBox - rawHeight) / 2 + padding / 2;
  }

  // Scale if needed to fit within viewBox minus padding
  const availableSize = viewBox - padding;
  const scale = Math.min(availableSize / rawWidth, availableSize / rawHeight, 1);

  // Group polygons by color for clean SVG output
  const groups = { 1: [], 2: [], 3: [] };

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < (grid[row]?.length || 0); col++) {
      const val = grid[row][col];
      if (val === 0 || !groups[val]) continue;

      const x = offsetX + col * tileSize * scale;
      const y = offsetY + row * tileSize * scale;
      const w = tileSize * scale;
      const h = tileSize * scale;
      const b = bevel * scale;

      const points = tilePoints(x, y, w, h, b);
      groups[val].push(`    <polygon points="${points}"/>`);
    }
  }

  // Map color codes to fill values
  const colorMap = {
    1: palette.dominant,
    2: palette.accent1,
    3: palette.accent2,
  };

  // Build SVG
  const lines = [];
  lines.push('<?xml version="1.0" encoding="UTF-8"?>');
  lines.push(`<svg id="Layer_1" xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="0 0 ${viewBox} ${viewBox}">`);
  lines.push('  <defs>');
  lines.push('    <style>');
  lines.push(`      .st0 { fill: ${palette.accent2}; }`);
  lines.push(`      .st1 { fill: ${palette.accent1}; }`);
  lines.push(`      .st2 { fill: ${palette.dominant}; }`);
  lines.push('    </style>');
  lines.push('  </defs>');
  lines.push('  <g>');

  // Emit dominant color first (background layer), then accents on top
  for (const colorCode of [1, 3, 2]) {
    if (groups[colorCode] && groups[colorCode].length > 0) {
      const fill = colorMap[colorCode];
      lines.push(`    <g fill="${fill}">`);
      lines.push(groups[colorCode].join('\n'));
      lines.push('    </g>');
    }
  }

  lines.push('  </g>');
  lines.push('</svg>');

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Utility: Parse existing SVG to extract grid
// ---------------------------------------------------------------------------

/**
 * Parses polygon points from an existing Kuration SVG and attempts to
 * reconstruct the grid. Useful for reverse-engineering existing icons.
 *
 * @param {string} svgContent - Raw SVG string
 * @param {number} [tileSize=17] - Expected tile size
 * @returns {Object} { grid, colors, bounds }
 */
function parseIconToGrid(svgContent, tileSize = 17) {
  const polygonRegex = /<polygon\s+(?:class="(st\d)"\s+)?points="([^"]+)"(?:\s+class="(st\d)")?/g;
  const tiles = [];
  let match;

  while ((match = polygonRegex.exec(svgContent)) !== null) {
    const className = match[1] || match[3] || 'st2';
    const points = match[2].trim().split(/\s+/).map(Number);

    // Extract bounding box from polygon points
    const xs = [];
    const ys = [];
    for (let i = 0; i < points.length; i += 2) {
      xs.push(points[i]);
      ys.push(points[i + 1]);
    }
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    tiles.push({ className, cx, cy, minX, minY, maxX, maxY });
  }

  if (tiles.length === 0) return { grid: [], colors: {}, bounds: null };

  // Find grid origin and step
  const allCx = tiles.map(t => t.cx).sort((a, b) => a - b);
  const allCy = tiles.map(t => t.cy).sort((a, b) => a - b);

  const minCx = allCx[0];
  const minCy = allCy[0];

  // Detect step size (most common distance between adjacent centers)
  const step = detectStep(allCx, allCy) || tileSize;

  // Build grid
  const gridTiles = tiles.map(t => ({
    col: Math.round((t.cx - minCx) / step),
    row: Math.round((t.cy - minCy) / step),
    className: t.className,
  }));

  const maxRow = Math.max(...gridTiles.map(t => t.row));
  const maxCol = Math.max(...gridTiles.map(t => t.col));

  // Build empty grid
  const grid = Array.from({ length: maxRow + 1 }, () =>
    Array(maxCol + 1).fill(0)
  );

  // Parse color mapping from SVG styles
  const styleRegex = /\.(st\d)\s*\{[^}]*fill:\s*(#[0-9a-fA-F]+)/g;
  const styleMap = {};
  let styleMatch;
  while ((styleMatch = styleRegex.exec(svgContent)) !== null) {
    styleMap[styleMatch[1]] = styleMatch[2].toLowerCase();
  }

  // Map class names to grid values
  const purple = '#4a0075';
  const classToValue = {};
  for (const [cls, color] of Object.entries(styleMap)) {
    if (color === purple) {
      classToValue[cls] = 1; // dominant
    } else if (color === '#ff1cc1' || color === '#fd1cbf') {
      classToValue[cls] = 2; // accent1 (pink)
    } else {
      classToValue[cls] = 3; // accent2 (cyan/lime)
    }
  }

  for (const t of gridTiles) {
    grid[t.row][t.col] = classToValue[t.className] || 1;
  }

  return { grid, colors: styleMap, bounds: { minCx, minCy, step } };
}

function detectStep(sortedXs, sortedYs) {
  const diffs = [];
  for (const arr of [sortedXs, sortedYs]) {
    for (let i = 1; i < arr.length; i++) {
      const d = arr[i] - arr[i - 1];
      if (d > 2) diffs.push(d); // ignore tiny diffs (same-column tiles)
    }
  }
  if (diffs.length === 0) return null;

  // Find the most common small difference (the grid step)
  diffs.sort((a, b) => a - b);
  const median = diffs[Math.floor(diffs.length / 2)];

  // Filter to diffs near the median and average them
  const nearby = diffs.filter(d => Math.abs(d - median) < median * 0.3);
  return nearby.reduce((s, d) => s + d, 0) / nearby.length;
}

// ---------------------------------------------------------------------------
// Grid helper: create empty grid
// ---------------------------------------------------------------------------

function emptyGrid(rows, cols) {
  return Array.from({ length: rows }, () => Array(cols).fill(0));
}

// ---------------------------------------------------------------------------
// Grid drawing helpers
// ---------------------------------------------------------------------------

/**
 * Draw a horizontal line on the grid.
 */
function drawHLine(grid, row, startCol, endCol, color = 1) {
  for (let c = startCol; c <= endCol; c++) {
    if (row >= 0 && row < grid.length && c >= 0 && c < grid[0].length) {
      grid[row][c] = color;
    }
  }
}

/**
 * Draw a vertical line on the grid.
 */
function drawVLine(grid, col, startRow, endRow, color = 1) {
  for (let r = startRow; r <= endRow; r++) {
    if (r >= 0 && r < grid.length && col >= 0 && col < grid[0].length) {
      grid[r][col] = color;
    }
  }
}

/**
 * Draw a diagonal line (slope +1 or -1) on the grid.
 */
function drawDiagonal(grid, startRow, startCol, length, dirRow = 1, dirCol = 1, color = 1) {
  for (let i = 0; i < length; i++) {
    const r = startRow + i * dirRow;
    const c = startCol + i * dirCol;
    if (r >= 0 && r < grid.length && c >= 0 && c < grid[0].length) {
      grid[r][c] = color;
    }
  }
}

/**
 * Draw a filled rectangle on the grid.
 */
function drawRect(grid, row, col, width, height, color = 1) {
  for (let r = row; r < row + height; r++) {
    for (let c = col; c < col + width; c++) {
      if (r >= 0 && r < grid.length && c >= 0 && c < grid[0].length) {
        grid[r][c] = color;
      }
    }
  }
}

/**
 * Draw a rectangle outline on the grid.
 */
function drawRectOutline(grid, row, col, width, height, color = 1) {
  drawHLine(grid, row, col, col + width - 1, color);
  drawHLine(grid, row + height - 1, col, col + width - 1, color);
  drawVLine(grid, col, row, row + height - 1, color);
  drawVLine(grid, col + width - 1, row, row + height - 1, color);
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

module.exports = {
  createIcon,
  parseIconToGrid,
  emptyGrid,
  drawHLine,
  drawVLine,
  drawDiagonal,
  drawRect,
  drawRectOutline,
  tilePoints,
  PALETTES,
};
