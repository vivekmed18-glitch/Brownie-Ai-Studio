import fs from 'fs';
import path from 'path';

// Valid 16x16 32-bit RGBA BMP/ICO binary for Gold Sparkle Favicon
function createValidIco() {
  const width = 16;
  const height = 16;
  const bpp = 32;
  const imageSize = 40 + (width * height * 4); // BITMAPINFOHEADER + RGBA pixels
  const buffer = Buffer.alloc(6 + 16 + imageSize);

  // ICONDIR Header
  buffer.writeUInt16LE(0, 0); // Reserved
  buffer.writeUInt16LE(1, 2); // 1 = ICO
  buffer.writeUInt16LE(1, 4); // 1 image

  // ICONDIRENTRY (16 bytes)
  buffer.writeUInt8(width, 6);        // Width 16
  buffer.writeUInt8(height, 7);       // Height 16
  buffer.writeUInt8(0, 8);            // Color palette
  buffer.writeUInt8(0, 9);            // Reserved
  buffer.writeUInt16LE(1, 10);        // Color planes
  buffer.writeUInt16LE(bpp, 12);      // Bits per pixel
  buffer.writeUInt32LE(imageSize, 14); // Bytes in resource
  buffer.writeUInt32LE(22, 18);        // Offset of (6 + 16) = 22

  // BITMAPINFOHEADER (40 bytes)
  let offset = 22;
  buffer.writeUInt32LE(40, offset); offset += 4;
  buffer.writeInt32LE(width, offset); offset += 4;
  buffer.writeInt32LE(height * 2, offset); offset += 4; // Height * 2 for mask
  buffer.writeUInt16LE(1, offset); offset += 2;
  buffer.writeUInt16LE(bpp, offset); offset += 2;
  buffer.writeUInt32LE(0, offset); offset += 4; // BI_RGB
  buffer.writeUInt32LE(width * height * 4, offset); offset += 4;
  buffer.writeInt32LE(0, offset); offset += 4;
  buffer.writeInt32LE(0, offset); offset += 4;
  buffer.writeUInt32LE(0, offset); offset += 4;
  buffer.writeUInt32LE(0, offset); offset += 4;

  // Pixels (bottom-up, BGRA)
  // Fill with dark rounded rect + gold diamond sparkle
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = offset + (y * width + x) * 4;
      const isCenter = Math.abs(x - 7.5) + Math.abs(y - 7.5) <= 4;
      const isBorder = (x >= 2 && x <= 13 && (y === 2 || y === 13)) || (y >= 2 && y <= 13 && (x === 2 || x === 13));
      
      if (isCenter) {
        // Gold #F59E0B: B=0x0B, G=0x9E, R=0xF5, A=0xFF
        buffer.writeUInt8(0x0B, idx);
        buffer.writeUInt8(0x9E, idx + 1);
        buffer.writeUInt8(0xF5, idx + 2);
        buffer.writeUInt8(0xFF, idx + 3);
      } else if (isBorder) {
        // Gold border
        buffer.writeUInt8(0x1B, idx);
        buffer.writeUInt8(0xB7, idx + 1);
        buffer.writeUInt8(0xFF, idx + 2);
        buffer.writeUInt8(0xCC, idx + 3);
      } else if (x >= 1 && x <= 14 && y >= 1 && y <= 14) {
        // Dark studio background #0B0C0F
        buffer.writeUInt8(0x0F, idx);
        buffer.writeUInt8(0x0C, idx + 1);
        buffer.writeUInt8(0x0B, idx + 2);
        buffer.writeUInt8(0xFF, idx + 3);
      } else {
        // Transparent
        buffer.writeUInt8(0, idx);
        buffer.writeUInt8(0, idx + 1);
        buffer.writeUInt8(0, idx + 2);
        buffer.writeUInt8(0, idx + 3);
      }
    }
  }

  return buffer;
}

const icoBuffer = createValidIco();
fs.writeFileSync(path.resolve('public', 'favicon.ico'), icoBuffer);
console.log('✅ Generated valid binary favicon.ico (16x16 32-bit RGBA)!');
