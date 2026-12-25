#!/usr/bin/env node
/*
 * LongDrive app icon generator — "Road Disc" (approved 25 Dec 2026).
 *
 * Pure Node, no dependencies. Draws the same artwork as icons/icon.svg
 * (purple/lavender -> deep indigo gradient, vinyl disc rings, white play
 * triangle in a dark centre, road dashes at the bottom) and writes the PNG
 * sizes the PWA / iOS home-screen icon need.
 *
 * Why this exists: icon PNGs are binary, so they are regenerated here and by
 * the "Build Icons" GitHub Actions workflow instead of being committed by
 * hand. Edit icons/icon.svg + this drawing together, then run:
 *   node scripts/generate-icons.js
 */
"use strict";

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ICONS_DIR = path.join(__dirname, "..", "icons");
const OUTPUTS = [
  ["icon-512.png", 512],
  ["icon-192.png", 192],
  ["icon-180.png", 180],
  ["apple-touch-icon.png", 180],
  ["apple-touch-icon-180x180.png", 180],
  ["favicon-32x32.png", 32],
  ["favicon-16x16.png", 16],
];

/* ── Colour helpers ─────────────────────────────────────────────────────── */

function hex(h) {
  return [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
}

function gradient(stops, t) {
  const x = Math.min(1, Math.max(0, t));
  for (let i = 1; i < stops.length; i++) {
    if (x <= stops[i][0]) {
      const [t0, c0] = stops[i - 1];
      const [t1, c1] = stops[i];
      const f = t1 === t0 ? 0 : (x - t0) / (t1 - t0);
      return [
        c0[0] + (c1[0] - c0[0]) * f,
        c0[1] + (c1[1] - c0[1]) * f,
        c0[2] + (c1[2] - c0[2]) * f,
      ];
    }
  }
  return stops[stops.length - 1][1].slice();
}

const BG = [
  [0, hex("#8f86e8")],
  [0.45, hex("#4b4396")],
  [0.78, hex("#241d5e")],
  [1, hex("#171238")],
];
const DISC = [
  [0, hex("#e6e1ff")],
  [0.55, hex("#9d94e8")],
  [1, hex("#6a63c8")],
];
const DARK = hex("#241d5e");
const LIGHT = hex("#f4f1ff");
const WHITE = [255, 255, 255];

function over(base, colour, alpha) {
  return [
    base[0] + (colour[0] - base[0]) * alpha,
    base[1] + (colour[1] - base[1]) * alpha,
    base[2] + (colour[2] - base[2]) * alpha,
  ];
}

/* ── Artwork, in the 512×512 coordinate space of icons/icon.svg ────────── */

function inTriangle(x, y) {
  // Play triangle: (238,208) (292,238) (238,268)
  if (x < 238 || x > 292) return false;
  const half = 30 * (1 - (x - 238) / 54);
  return Math.abs(y - 238) <= half;
}

function inRoundedRect(x, y, rx, ry, w, h, r) {
  if (x < rx || x > rx + w || y < ry || y > ry + h) return false;
  const cx = Math.min(Math.max(x, rx + r), rx + w - r);
  const cy = Math.min(Math.max(y, ry + r), ry + h - r);
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function colourAt(x, y) {
  const u = x / 512;
  const v = y / 512;

  // Background gradient, direction (0,0) -> (0.7,1) as in the SVG.
  let c = gradient(BG, (0.7 * u + v) / (0.7 * 0.7 + 1));

  // Soft top glow.
  const gd = Math.hypot(u - 0.5, v - 0.08);
  if (gd < 0.75) c = over(c, WHITE, 0.32 * (1 - gd / 0.75));

  // Vinyl disc.
  const d = Math.hypot(x - 256, y - 238);
  if (d <= 138) {
    c = gradient(DISC, (u + v) / 2);
    if (Math.abs(d - 104) <= 5) c = over(c, DARK, 0.35);
    if (Math.abs(d - 76) <= 4) c = over(c, DARK, 0.28);
    if (d <= 52) c = DARK.slice();
    if (inTriangle(x, y)) c = LIGHT.slice();
  }
  if (Math.abs(d - 138) <= 2.5) c = over(c, WHITE, 0.55);

  // Road dashes.
  const dashes = [118, 196, 274, 352];
  for (let i = 0; i < dashes.length; i++) {
    if (inRoundedRect(x, y, dashes[i], 414, 52, 13, 6.5)) {
      c = i === dashes.length - 1 ? over(c, LIGHT, 0.45) : LIGHT.slice();
    }
  }

  return c;
}

/* ── Rasterise with supersampling for clean edges ───────────────────────── */

function render(size) {
  const ss = Math.max(2, Math.min(8, Math.floor(2048 / size)));
  const hi = size * ss;
  const scale = 512 / hi;
  const rgba = Buffer.alloc(size * size * 4);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const c = colourAt(
            (px * ss + sx + 0.5) * scale,
            (py * ss + sy + 0.5) * scale
          );
          r += c[0];
          g += c[1];
          b += c[2];
        }
      }
      const n = ss * ss;
      const o = (py * size + px) * 4;
      rgba[o] = Math.round(r / n);
      rgba[o + 1] = Math.round(g / n);
      rgba[o + 2] = Math.round(b / n);
      rgba[o + 3] = 255;
    }
  }
  return rgba;
}

/* ── Minimal PNG encoder (RGBA, filter 0, zlib) ─────────────────────────── */

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ── Main ───────────────────────────────────────────────────────────────── */

function main() {
  fs.mkdirSync(ICONS_DIR, { recursive: true });
  const cache = new Map();
  for (const [name, size] of OUTPUTS) {
    if (!cache.has(size)) cache.set(size, encodePng(size, render(size)));
    const png = cache.get(size);
    fs.writeFileSync(path.join(ICONS_DIR, name), png);
    console.log(`icons/${name} (${size}x${size}, ${png.length} bytes)`);
  }
}

if (require.main === module) main();
