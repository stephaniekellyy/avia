/**
 * Generates the Avia PWA icon set as real PNG files.
 *
 * Written with only Node built-ins (zlib) so the project gains no image
 * dependency. The mark is a white rounded-square glyph on the blue-700 brand
 * colour: deliberately simple placeholder artwork, sized and shaped correctly
 * so Chrome's installability checks and maskable-icon safe zone are satisfied.
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
mkdirSync(outDir, { recursive: true });

const BRAND = { r: 0x0b, g: 0x4f, b: 0xa8 }; // blue-700
const WHITE = { r: 0xff, g: 0xff, b: 0xff };

const crcTable = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = 0 ^ -1;
  for (let i = 0; i < buf.length; i++) c = (c >>> 8) ^ crcTable[(c ^ buf[i]) & 0xff];
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData), 0);
  return Buffer.concat([length, typeAndData, crc]);
}

/**
 * @param {number} size   icon edge length in pixels
 * @param {boolean} maskable  if true the glyph shrinks into the 80% safe zone
 */
function renderPng(size, maskable) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 2; // colour type: truecolour RGB
  header[10] = 0; // deflate
  header[11] = 0; // adaptive filtering
  header[12] = 0; // no interlace

  // Glyph geometry: a rounded square, inset further for maskable icons so it
  // survives Android's circular crop.
  const inset = maskable ? size * 0.3 : size * 0.22;
  const min = inset;
  const max = size - inset;
  const radius = (max - min) * 0.28;
  const barInset = (max - min) * 0.3;

  const raw = Buffer.alloc(size * (size * 3 + 1));
  let offset = 0;

  for (let y = 0; y < size; y++) {
    raw[offset++] = 0; // filter type for this scanline

    for (let x = 0; x < size; x++) {
      let colour = BRAND;

      const insideBox = x >= min && x <= max && y >= min && y <= max;
      if (insideBox) {
        // Round the corners of the glyph box.
        const dx = Math.max(min + radius - x, x - (max - radius), 0);
        const dy = Math.max(min + radius - y, y - (max - radius), 0);
        const rounded = dx * dx + dy * dy <= radius * radius;

        if (rounded) {
          // Carve a horizontal bar out of the middle so the mark reads as a
          // glyph rather than a plain square.
          const inBar =
            y > min + barInset &&
            y < max - barInset &&
            x > min + barInset * 0.5 &&
            x < max - barInset * 0.5;
          colour = inBar ? BRAND : WHITE;
        }
      }

      raw[offset++] = colour.r;
      raw[offset++] = colour.g;
      raw[offset++] = colour.b;
    }
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const targets = [
  { file: 'icon-192.png', size: 192, maskable: false },
  { file: 'icon-512.png', size: 512, maskable: false },
  { file: 'icon-maskable-192.png', size: 192, maskable: true },
  { file: 'icon-maskable-512.png', size: 512, maskable: true },
  { file: 'apple-touch-icon.png', size: 180, maskable: false },
];

for (const { file, size, maskable } of targets) {
  const png = renderPng(size, maskable);
  writeFileSync(join(outDir, file), png);
  console.log(`wrote icons/${file} (${size}x${size}, ${png.length} bytes)`);
}
