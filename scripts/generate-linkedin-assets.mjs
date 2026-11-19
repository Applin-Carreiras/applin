import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'brand-kit-applin-carreiras', 'linkedin');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Read vector paths from applin-carreiras-dark-stacked.svg
const svgDarkPath = path.join(rootDir, 'brand-kit-applin-carreiras', 'svg', 'applin-carreiras-dark-stacked.svg');
const svgDarkContent = fs.readFileSync(svgDarkPath, 'utf8');
const innerMatch = svgDarkContent.match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
const logoInner = innerMatch ? innerMatch[1] : '';

// 2256 x 382 (Company Banner 2x Retina)
// LinkedIn Desktop Avatar extends up to x=680px from the left!
// Safe zone for all visual elements is x=720px to x=2200px.
const bannerSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2256 382" width="2256" height="382">
  <defs>
    <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061526"/>
      <stop offset="60%" stop-color="#0A2540"/>
      <stop offset="100%" stop-color="#061526"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#FFFFFF" stroke-width="0.5" stroke-opacity="0.035"/>
    </pattern>
  </defs>

  <!-- Background -->
  <rect width="2256" height="382" fill="url(#bgGradient)"/>
  <rect width="2256" height="382" fill="url(#grid)"/>

  <!-- Top Red Accent Bar -->
  <line x1="0" y1="3" x2="2256" y2="3" stroke="#BA2221" stroke-width="6"/>

  <!-- SAFE ZONE: x=740 to x=2200 -->

  <!-- Logo Master block (shifted completely out of avatar reach) -->
  <g transform="translate(740, 74) scale(0.52)">
    ${logoInner}
  </g>

  <!-- Vertical Divider -->
  <line x1="1280" y1="80" x2="1280" y2="302" stroke="#FFFFFF" stroke-width="1.5" stroke-opacity="0.18"/>

  <!-- Editorial Mission & Pillars -->
  <g transform="translate(1330, 0)">
    <!-- Tagline Kicker -->
    <text x="0" y="128" fill="#BA2221" font-family="'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif" font-size="20" font-weight="700" letter-spacing="3.5">PORTAL EDITORIAL DE EMPREGABILIDADE</text>
    
    <!-- Headline -->
    <text x="0" y="180" fill="#FFFFFF" font-family="'Georgia', serif" font-size="33" font-weight="600" letter-spacing="0.5">Informação prática, acolhedora e confiável</text>
    
    <!-- Pillars -->
    <text x="0" y="232" fill="#94A3B8" font-family="'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif" font-size="20" font-weight="400" letter-spacing="0.3">
      Currículo ATS sem mistério  <tspan fill="#BA2221">•</tspan>  Direitos CLT &amp; MTE  <tspan fill="#BA2221">•</tspan>  Carreira 45+
    </text>
    
    <!-- Domain Tag -->
    <g transform="translate(0, 260)">
      <rect width="180" height="36" rx="6" fill="#0A2540" stroke="#1E3A8A" stroke-width="1.2"/>
      <text x="90" y="24" text-anchor="middle" fill="#38BDF8" font-family="'Segoe UI', monospace" font-size="16" font-weight="600">applin.com.br</text>
    </g>
  </g>
</svg>`;

async function run() {
  const svgFile = path.join(outDir, 'linkedin-cover-banner-2256x382.svg');
  const png2x = path.join(outDir, 'linkedin-cover-banner-2256x382.png');
  const png1x = path.join(outDir, 'linkedin-cover-banner-1128x191.png');

  fs.writeFileSync(svgFile, bannerSvg, 'utf8');

  await sharp(Buffer.from(bannerSvg))
    .png({ quality: 100 })
    .toFile(png2x);

  await sharp(Buffer.from(bannerSvg))
    .resize(1128, 191)
    .png({ quality: 100 })
    .toFile(png1x);

  console.log('Successfully regenerated LinkedIn banners with avatar offset safe-zone!');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
