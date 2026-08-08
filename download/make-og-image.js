// Generates a 1200x630 og-image.png (brand banner, no text) for the smart link page.
// Usage: node make-og-image.js
const zlib = require('zlib');
const fs = require('fs');

const W = 1200, H = 630;
// Raw RGBA rows, bottom-up per PNG spec
const buf = Buffer.alloc((W * 4 + 1) * H);
const coral = [255, 107, 91];
const navy  = [26, 42, 74];
const cream = [255, 248, 240];
const blue  = [59, 91, 165];

function mix(a, b, t) {
  return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
}

for (let y = 0; y < H; y++) {
  const rowStart = y * (W * 4 + 1);
  buf[rowStart] = 0; // filter type 0
  const t = y / (H - 1);
  // diagonal gradient coral -> navy
  const bg = mix(coral, navy, t);
  for (let x = 0; x < W; x++) {
    let r = bg[0], g = bg[1], b = bg[2];
    const dx = x / W;
    // subtle cream glow from top-left
    const glow = Math.max(0, 1 - Math.sqrt(dx*dx + t*t) * 0.9);
    r = Math.min(255, r + glow * 40);
    g = Math.min(255, g + glow * 30);
    b = Math.min(255, b + glow * 40);
    // rounded "app icon" square near center-left
    const cx = W * 0.32, cy = H * 0.5, s = 200, rad = 48;
    const inBox = Math.abs(x - cx) <= s/2 && Math.abs(y - cy) <= s/2;
    if (inBox) {
      const ex = Math.min(s/2, Math.max(-s/2, x - cx));
      const ey = Math.min(s/2, Math.max(-s/2, y - cy));
      const corner = (Math.abs(ex) - (s/2 - rad)) > 0 && (Math.abs(ey) - (s/2 - rad)) > 0;
      const dist = Math.sqrt(Math.pow(Math.abs(ex) - (s/2-rad), 2) + Math.pow(Math.abs(ey) - (s/2-rad), 2));
      if (!corner || dist <= rad) {
        [r, g, b] = mix(cream, blue, dx * 0.4 + t * 0.3);
      }
    }
    const off = rowStart + 1 + x * 4;
    buf[off] = r; buf[off+1] = g; buf[off+2] = b; buf[off+3] = 255;
  }
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcBuf) >>> 0, 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

// standard CRC32
let crcTable;
function crc32(buf) {
  if (!crcTable) {
    crcTable = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xFFFFFFFF;
  for (const byte of buf) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 0xFF];
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8;  // bit depth
ihdr[9] = 6;  // color type RGBA
ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(buf)),
  chunk('IEND', Buffer.alloc(0)),
]);

fs.writeFileSync('og-image.png', png);
console.log('Wrote og-image.png (' + png.length + ' bytes, ' + W + 'x' + H + ')');
