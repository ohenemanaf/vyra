import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outDir = path.resolve(__dirname, '../build');

// CRC32 table for valid PNG chunks
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// Signed distance function for a rounded rectangle centered at (cx, cy)
function sdRoundedBox(px, py, cx, cy, halfW, halfH, r) {
  const dx = Math.abs(px - cx) - halfW + r;
  const dy = Math.abs(py - cy) - halfH + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

// Signed distance for a soft isometric diamond / layered architectural slab
function sdDiamondSlab(px, py, cx, cy, halfW, halfH, thickness) {
  // Top face diamond: |x|/halfW + |y|/halfH <= 1
  const dx = Math.abs(px - cx) / halfW;
  const dy = Math.abs(py - cy) / halfH;
  const topDist = (dx + dy - 1) * Math.min(halfW, halfH) * 0.72;

  // Vertical skirt below the diamond for tactile architectural depth
  if (thickness <= 0) return topDist;
  const shiftedDy = Math.abs(py - (cy + thickness)) / halfH;
  const botDist = (dx + shiftedDy - 1) * Math.min(halfW, halfH) * 0.72;
  const inBand =
    py >= cy &&
    py <= cy + thickness &&
    dx <= 1.0 &&
    Math.abs(px - cx) <= halfW;
  if (inBand) {
    return Math.min(topDist, botDist, (dx - 1) * halfW * 0.65);
  }
  return Math.min(topDist, botDist);
}

function blendPixel(buf, idx, r, g, b, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  if (a <= 0) return;
  const inv = 1 - a;
  const dr = buf[idx];
  const dg = buf[idx + 1];
  const db = buf[idx + 2];
  const da = buf[idx + 3] / 255;

  const outA = a + da * inv;
  if (outA <= 0) return;
  buf[idx] = Math.round((r * a + dr * da * inv) / outA);
  buf[idx + 1] = Math.round((g * a + dg * da * inv) / outA);
  buf[idx + 2] = Math.round((b * a + db * da * inv) / outA);
  buf[idx + 3] = Math.round(outA * 255);
}

function renderVyraIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const aa = 1.2 / size;
  const samples = 2; // 2x2 supersampling for crisp edges at 16–512px

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;
      let aAcc = 0;

      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const u = (x + (sx + 0.5) / samples) / size;
          const v = (y + (sy + 0.5) / samples) / size;

          const tmp = [0, 0, 0, 0];

          // Rounded app tile (#6557E8 -> subtle deep violet #4B3EC4 vertical depth)
          const tileDist = sdRoundedBox(u, v, 0.5, 0.5, 0.455, 0.455, 0.215);
          if (tileDist < aa) {
            const tileA = Math.max(0, Math.min(1, 0.5 - tileDist / aa));
            const grad = Math.max(0, Math.min(1, (v - 0.08) / 0.84));
            const bgR = Math.round(118 * (1 - grad) + 74 * grad);
            const bgG = Math.round(103 * (1 - grad) + 60 * grad);
            const bgB = Math.round(248 * (1 - grad) + 198 * grad);
            blendPixel(tmp, 0, bgR, bgG, bgB, tileA);

            // Subtle inner top highlight border
            const innerDist = Math.abs(tileDist + 0.008);
            if (innerDist < 0.009) {
              const rim = (1 - innerDist / 0.009) * 0.22 * (1 - v * 0.7);
              blendPixel(tmp, 0, 255, 255, 255, rim * tileA);
            }
          }

          // Three stacked architectural layers (Design. Define. Develop.)
          const layers = [
            { cy: 0.655, hw: 0.26, hh: 0.12, r: 183, g: 172, b: 255, a: 0.56, thick: 0.032 },
            { cy: 0.505, hw: 0.26, hh: 0.12, r: 237, g: 233, b: 254, a: 0.86, thick: 0.032 },
            { cy: 0.355, hw: 0.26, hh: 0.12, r: 255, g: 255, b: 255, a: 1.0, thick: 0.028 },
          ];

          for (const layer of layers) {
            const d = sdDiamondSlab(u, v, 0.5, layer.cy, layer.hw, layer.hh, layer.thick);
            if (d < aa) {
              const la = Math.max(0, Math.min(1, 0.5 - d / aa)) * layer.a;
              blendPixel(tmp, 0, layer.r, layer.g, layer.b, la);
            }
          }

          rAcc += tmp[0];
          gAcc += tmp[1];
          bAcc += tmp[2];
          aAcc += tmp[3];
        }
      }

      const n = samples * samples;
      const idx = (y * size + x) * 4;
      rgba[idx] = Math.round(rAcc / n);
      rgba[idx + 1] = Math.round(gAcc / n);
      rgba[idx + 2] = Math.round(bAcc / n);
      rgba[idx + 3] = Math.round(aAcc / n);
    }
  }

  return encodePng(size, size, rgba);
}

// Pack multiple PNG images into a standard Windows multi-resolution .ico file
function encodeIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // icon type
  header.writeUInt16LE(entries.length, 4);

  const dirEntries = [];
  let offset = 6 + entries.length * 16;
  for (const { size, png } of entries) {
    const dir = Buffer.alloc(16);
    dir[0] = size >= 256 ? 0 : size;
    dir[1] = size >= 256 ? 0 : size;
    dir[2] = 0;
    dir[3] = 0;
    dir.writeUInt16LE(1, 4); // planes
    dir.writeUInt16LE(32, 6); // bpp
    dir.writeUInt32LE(png.length, 8);
    dir.writeUInt32LE(offset, 12);
    dirEntries.push(dir);
    offset += png.length;
  }

  return Buffer.concat([header, ...dirEntries, ...entries.map((e) => e.png)]);
}

fs.mkdirSync(outDir, { recursive: true });

const icon512 = renderVyraIcon(512);
fs.writeFileSync(path.join(outDir, 'icon.png'), icon512);

const icoSizes = [256, 64, 48, 32, 16];
const icoEntries = icoSizes.map((size) => ({ size, png: renderVyraIcon(size) }));
const icoBuffer = encodeIco(icoEntries);
fs.writeFileSync(path.join(outDir, 'icon.ico'), icoBuffer);

console.log(`Generated build/icon.png (${icon512.length} bytes) and build/icon.ico (${icoBuffer.length} bytes)`);
