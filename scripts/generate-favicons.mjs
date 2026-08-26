import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const publicDir = path.resolve('public');
const svgBuffer = fs.readFileSync(path.join(publicDir, 'icon.svg'));

async function generate() {
  console.log('Generating crisp favicon and app icons from icon.svg...');

  // 1. favicon-48x48.png (Google search preferred 48px square)
  await sharp(svgBuffer)
    .resize(48, 48)
    .png()
    .toFile(path.join(publicDir, 'favicon-48x48.png'));
  console.log('✓ Created favicon-48x48.png');

  // 2. favicon-96x96.png (High-DPI search & Android tab)
  await sharp(svgBuffer)
    .resize(96, 96)
    .png()
    .toFile(path.join(publicDir, 'favicon-96x96.png'));
  console.log('✓ Created favicon-96x96.png');

  // 3. apple-touch-icon.png (180x180 for iOS)
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));
  console.log('✓ Created apple-touch-icon.png');

  // 4. icon-192.png (PWA / Android)
  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'icon-192.png'));
  console.log('✓ Created icon-192.png');

  // 5. icon-512.png & logo.png (512x512 replacement for old purple bottle logo)
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'icon-512.png'));
  console.log('✓ Created icon-512.png');

  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'logo.png'));
  console.log('✓ Overwritten logo.png with new emblem');

  // 6. favicon.ico (using 48x48 PNG buffer)
  const icoBuffer = await sharp(svgBuffer)
    .resize(48, 48)
    .png()
    .toBuffer();
  
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoBuffer);
  fs.writeFileSync(path.resolve('app', 'favicon.ico'), icoBuffer);
  console.log('✓ Created favicon.ico in public/ and app/');

  console.log('All favicon and search engine assets successfully generated!');
}

generate().catch(err => {
  console.error('Generation failed:', err);
  process.exit(1);
});
