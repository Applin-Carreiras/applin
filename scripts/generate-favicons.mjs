import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

async function createIco(pngBuffers, outputPath) {
  const count = pngBuffers.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(count, 4); // count

  const entrySize = 16;
  const entries = Buffer.alloc(count * entrySize);
  let currentOffset = 6 + count * entrySize;

  for (let i = 0; i < count; i++) {
    const { buffer, size } = pngBuffers[i];
    const entryOffset = i * entrySize;
    entries.writeUInt8(size >= 256 ? 0 : size, entryOffset);
    entries.writeUInt8(size >= 256 ? 0 : size, entryOffset + 1);
    entries.writeUInt8(0, entryOffset + 2); // color count
    entries.writeUInt8(0, entryOffset + 3); // reserved
    entries.writeUInt16LE(1, entryOffset + 4); // planes
    entries.writeUInt16LE(32, entryOffset + 6); // bpp
    entries.writeUInt32LE(buffer.length, entryOffset + 8);
    entries.writeUInt32LE(currentOffset, entryOffset + 12);
    currentOffset += buffer.length;
  }

  const fileData = Buffer.concat([header, entries, ...pngBuffers.map(p => p.buffer)]);
  fs.writeFileSync(outputPath, fileData);
}

async function run() {
  const repoRoot = process.cwd();
  const svgPath = path.join(repoRoot, 'brand-kit-applin-carreiras/svg/applin-icon-badge-white.svg');
  const svg = fs.readFileSync(svgPath);
  
  const png16 = await sharp(svg).resize(16, 16).png().toBuffer();
  const png32 = await sharp(svg).resize(32, 32).png().toBuffer();
  const png48 = await sharp(svg).resize(48, 48).png().toBuffer();
  const png180 = await sharp(svg).resize(180, 180).png().toBuffer();
  const png512 = await sharp(svg).resize(512, 512).png().toBuffer();

  const icoPath = path.join(repoRoot, 'src/app/favicon.ico');
  await createIco([
    { buffer: png16, size: 16 },
    { buffer: png32, size: 32 },
    { buffer: png48, size: 48 },
  ], icoPath);

  fs.copyFileSync(icoPath, path.join(repoRoot, 'public/favicon.ico'));
  fs.writeFileSync(path.join(repoRoot, 'public/favicon-16x16.png'), png16);
  fs.writeFileSync(path.join(repoRoot, 'public/favicon-32x32.png'), png32);
  fs.writeFileSync(path.join(repoRoot, 'src/app/icon.png'), png32);
  fs.writeFileSync(path.join(repoRoot, 'public/images/favicon-32.png'), png32);
  fs.writeFileSync(path.join(repoRoot, 'public/apple-touch-icon.png'), png180);
  fs.writeFileSync(path.join(repoRoot, 'public/images/favicon-180.png'), png180);
  fs.writeFileSync(path.join(repoRoot, 'public/images/favicon-512.png'), png512);

  console.log('SUCCESS: Generated all high-contrast white badge favicons!');
}

run().catch(console.error);
