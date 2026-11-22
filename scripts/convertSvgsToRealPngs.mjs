import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const publicDir = path.resolve('public');
const imagesDir = path.join(publicDir, 'images');

const assets = [
  {
    svgPath: path.join(publicDir, 'og-image.svg'),
    pngPath: path.join(publicDir, 'og-image.png'),
    width: 1200,
    height: 630
  },
  {
    svgPath: path.join(publicDir, 'og-image.svg'),
    pngPath: path.join(publicDir, 'twitter-image.png'),
    width: 1200,
    height: 630
  },
  {
    svgPath: path.join(publicDir, 'favicon.svg'),
    pngPath: path.join(publicDir, 'apple-touch-icon.png'),
    width: 180,
    height: 180
  },
  {
    svgPath: path.join(imagesDir, 'hero-studio-photo.svg'),
    pngPath: path.join(imagesDir, 'hero-studio-photo.png'),
    width: 1200,
    height: 600
  },
  {
    svgPath: path.join(imagesDir, 'style-presets-photo.svg'),
    pngPath: path.join(imagesDir, 'style-presets-photo.png'),
    width: 1200,
    height: 600
  },
  {
    svgPath: path.join(imagesDir, 'features-suite-photo.svg'),
    pngPath: path.join(imagesDir, 'features-suite-photo.png'),
    width: 1200,
    height: 600
  },
  {
    svgPath: path.join(imagesDir, 'business-hq-photo.svg'),
    pngPath: path.join(imagesDir, 'business-hq-photo.png'),
    width: 1200,
    height: 600
  }
];

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

for (const item of assets) {
  if (!fs.existsSync(item.svgPath)) {
    console.warn('SVG missing:', item.svgPath);
    continue;
  }

  // Create temporary HTML file wrapping the SVG with exact dimensions
  const svgContent = fs.readFileSync(item.svgPath, 'utf-8');
  const tempHtml = path.join(publicDir, `_temp_${path.basename(item.pngPath, '.png')}.html`);
  const htmlDoc = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: ${item.width}px; height: ${item.height}px; overflow: hidden; background: #0A0A0B; }
  svg { width: 100%; height: 100%; display: block; }
</style>
</head>
<body>
${svgContent}
</body>
</html>`;

  fs.writeFileSync(tempHtml, htmlDoc, 'utf-8');

  try {
    const cmd = `"${chromePath}" --headless=new --disable-gpu --window-size=${item.width},${item.height} --screenshot="${item.pngPath}" "file:///${tempHtml.replace(/\\/g, '/')}"`;
    execSync(cmd, { stdio: 'pipe' });
    console.log(`Rendered binary PNG: ${item.pngPath} (${fs.statSync(item.pngPath).size} bytes)`);
  } catch (err) {
    console.error(`Error rendering ${item.pngPath}:`, err);
  } finally {
    if (fs.existsSync(tempHtml)) {
      fs.unlinkSync(tempHtml);
    }
  }
}

console.log('All binary PNGs successfully rendered via Chrome!');
