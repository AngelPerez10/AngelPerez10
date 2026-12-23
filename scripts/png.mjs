// PNG con paleta: el paisaje usa pocos colores y así pesa bastante menos que en RGBA.
import { crc32, deflateSync } from 'node:zlib';

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const size = Buffer.alloc(4), check = Buffer.alloc(4);
  size.writeUInt32BE(data.length);
  check.writeUInt32BE(crc32(body));
  return Buffer.concat([size, body, check]);
}

/** @param {Uint8Array} rgba @param {number} width @param {number} height */
export function encodePng(rgba, width, height) {
  const source = Buffer.from(rgba.buffer, rgba.byteOffset, rgba.byteLength);
  const palette = new Map();
  const index = new Uint8Array(width * height);
  for (let i = 0; i < index.length; i++) {
    const color = source.readUInt32BE(i * 4);
    if (!palette.has(color)) palette.set(color, palette.size);
    index[i] = palette.get(color);
  }
  if (palette.size > 256) throw new Error(`Demasiados colores para una paleta: ${palette.size}`);
  const depth = [1, 2, 4, 8].find((bits) => palette.size <= 2 ** bits) ?? 8;
  const stride = Math.ceil((width * depth) / 8);
  const rows = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      rows[y * (stride + 1) + 1 + ((x * depth) >> 3)] |= index[y * width + x] << (8 - depth - ((x * depth) % 8));
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([depth, 3], 8);
  const colors = [...palette.keys()];
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('PLTE', Buffer.from(colors.flatMap((c) => [c >>> 24, (c >>> 16) & 255, (c >>> 8) & 255]))),
    chunk('tRNS', Buffer.from(colors.map((c) => c & 255))),
    chunk('IDAT', deflateSync(rows, { level: 9, memLevel: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
