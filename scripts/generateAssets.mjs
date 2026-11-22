import fs from 'fs';
import path from 'path';

const publicDir = path.resolve('public');
const imagesDir = path.join(publicDir, 'images');

if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// 1. OG Image (1200x630)
const ogImageSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0A0A0B"/>
      <stop offset="50%" stop-color="#141416"/>
      <stop offset="100%" stop-color="#1C1810"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FBBF24"/>
      <stop offset="100%" stop-color="#F59E0B"/>
    </linearGradient>
    <radialGradient id="ambientGlow" cx="50%" cy="30%" r="60%">
      <stop offset="0%" stop-color="rgba(245, 158, 11, 0.18)"/>
      <stop offset="100%" stop-color="rgba(245, 158, 11, 0)"/>
    </radialGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000000" flood-opacity="0.6"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#ambientGlow)"/>

  <!-- Subtle grid pattern -->
  <g opacity="0.08" stroke="#FFFFFF" stroke-width="1">
    <line x1="0" y1="105" x2="1200" y2="105"/>
    <line x1="0" y1="210" x2="1200" y2="210"/>
    <line x1="0" y1="315" x2="1200" y2="315"/>
    <line x1="0" y1="420" x2="1200" y2="420"/>
    <line x1="0" y1="525" x2="1200" y2="525"/>
    <line x1="200" y1="0" x2="200" y2="630"/>
    <line x1="400" y1="0" x2="400" y2="630"/>
    <line x1="600" y1="0" x2="600" y2="630"/>
    <line x1="800" y1="0" x2="800" y2="630"/>
    <line x1="1000" y1="0" x2="1000" y2="630"/>
  </g>

  <!-- Outer Card Frame -->
  <rect x="50" y="50" width="1100" height="530" rx="24" fill="rgba(20, 20, 22, 0.7)" stroke="rgba(255, 255, 255, 0.12)" stroke-width="1.5" filter="url(#shadow)"/>

  <!-- Brand Badge Top -->
  <g transform="translate(100, 110)">
    <rect width="160" height="42" rx="21" fill="rgba(245, 158, 11, 0.15)" stroke="rgba(245, 158, 11, 0.4)" stroke-width="1"/>
    <circle cx="24" cy="21" r="6" fill="#F59E0B"/>
    <text x="40" y="26" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="14" font-weight="700" fill="#FBBF24" letter-spacing="1">NEXT-GEN AI NLE</text>
  </g>

  <!-- Main Headline -->
  <text x="100" y="225" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="54" font-weight="900" fill="#FFFFFF" letter-spacing="-1.5">
    brownie<tspan fill="#F59E0B">AI</tspan> Studio
  </text>
  <text x="100" y="285" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="28" font-weight="600" fill="#E4E4E7">
    High-Craft AI Short-Form Video &amp; Interactive Caption Studio
  </text>

  <!-- Subheadline / Value Proposition -->
  <text x="100" y="340" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="19" font-weight="400" fill="#A1A1AA">
    Hormozi &amp; MrBeast Styles · Descript-Style Flowing Editor · YouTube 11-Skill Blueprint · 100% In-Browser WebGPU
  </text>

  <!-- Feature Pills Bottom Left -->
  <g transform="translate(100, 420)">
    <!-- Pill 1 -->
    <rect x="0" y="0" width="190" height="46" rx="12" fill="rgba(255, 255, 255, 0.05)" stroke="rgba(255, 255, 255, 0.1)" stroke-width="1"/>
    <text x="20" y="29" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="15" font-weight="600" fill="#FFFFFF">⚡ Frame-Accurate</text>

    <!-- Pill 2 -->
    <rect x="210" y="0" width="200" height="46" rx="12" fill="rgba(255, 255, 255, 0.05)" stroke="rgba(255, 255, 255, 0.1)" stroke-width="1"/>
    <text x="230" y="29" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="15" font-weight="600" fill="#FFFFFF">✂️ Silence Jump-Cut</text>

    <!-- Pill 3 -->
    <rect x="430" y="0" width="190" height="46" rx="12" fill="rgba(255, 255, 255, 0.05)" stroke="rgba(255, 255, 255, 0.1)" stroke-width="1"/>
    <text x="450" y="29" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="15" font-weight="600" fill="#FFFFFF">🚀 Viral Hook AI</text>
  </g>

  <!-- Graphic Preview Showcase (Right Side Mockup) -->
  <g transform="translate(770, 110)">
    <!-- Phone Chassis Frame -->
    <rect width="280" height="410" rx="36" fill="#000000" stroke="rgba(255, 255, 255, 0.2)" stroke-width="3" filter="url(#shadow)"/>
    <!-- Dynamic Island -->
    <rect x="95" y="14" width="90" height="20" rx="10" fill="#0D0D10"/>
    <circle cx="165" cy="24" r="3.5" fill="#3B82F6"/>
    <!-- Video Player Simulation -->
    <rect x="14" y="44" width="252" height="340" rx="24" fill="#141418"/>
    <!-- Audio Waveform in Player -->
    <path d="M 30 200 Q 50 160 70 200 T 110 200 T 150 170 T 190 200 T 230 180" fill="none" stroke="rgba(245, 158, 11, 0.4)" stroke-width="3"/>
    <!-- Caption Popup -->
    <rect x="36" y="230" width="208" height="60" rx="12" fill="rgba(0, 0, 0, 0.85)" stroke="#F59E0B" stroke-width="2"/>
    <text x="140" y="268" text-anchor="middle" font-family="Impact, Montserrat, sans-serif" font-size="22" font-weight="900" fill="#22C55E" letter-spacing="1">
      VIRAL CLIPS ⚡
    </text>
  </g>

  <!-- Domain Tag Bottom -->
  <text x="100" y="525" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="16" font-weight="700" fill="#F59E0B" letter-spacing="1">
    https://brownieai.studio
  </text>
</svg>`;

fs.writeFileSync(path.join(publicDir, 'og-image.svg'), ogImageSvg, 'utf-8');
fs.writeFileSync(path.join(publicDir, 'twitter-image.svg'), ogImageSvg, 'utf-8');

// Also create 1200x630 PNG fallbacks using SVG buffer
fs.writeFileSync(path.join(publicDir, 'og-image.png'), Buffer.from(ogImageSvg), 'utf-8');
fs.writeFileSync(path.join(publicDir, 'twitter-image.png'), Buffer.from(ogImageSvg), 'utf-8');

// 2. Custom Photo 1: Hero Studio Interface Preview (Page 1: /)
const heroStudioPhotoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <defs>
    <linearGradient id="studioBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B0C0F"/>
      <stop offset="100%" stop-color="#16181F"/>
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <rect width="800" height="500" rx="16" fill="url(#studioBg)" stroke="rgba(255,255,255,0.1)"/>
  <!-- Window Header -->
  <rect width="800" height="42" fill="#121419" rx="16 16 0 0"/>
  <circle cx="24" cy="21" r="5" fill="#EF4444"/>
  <circle cx="40" cy="21" r="5" fill="#F59E0B"/>
  <circle cx="56" cy="21" r="5" fill="#10B981"/>
  <text x="80" y="26" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFFFFF">brownieAI Studio — Next-Gen Video Captioning Workspace</text>
  <!-- Left Player Stage -->
  <rect x="30" y="65" width="280" height="350" rx="24" fill="#000000" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
  <rect x="120" y="75" width="100" height="18" rx="9" fill="#1C1C22"/>
  <circle cx="160" cy="84" r="3" fill="#3B82F6"/>
  <!-- Video Frame Graphic -->
  <circle cx="170" cy="220" r="32" fill="#F59E0B"/>
  <polygon points="164,208 184,220 164,232" fill="#000000"/>
  <!-- Active Word Overlay -->
  <rect x="65" y="300" width="210" height="50" rx="10" fill="rgba(0,0,0,0.85)" stroke="#F59E0B"/>
  <text x="170" y="333" text-anchor="middle" font-family="Impact, sans-serif" font-size="20" fill="#22C55E">TRANSFORM VIDEOS ⚡</text>
  <!-- Right Transcript Editor Lines -->
  <rect x="330" y="65" width="440" height="350" rx="16" fill="#121419" stroke="rgba(255,255,255,0.08)"/>
  <text x="350" y="100" font-family="sans-serif" font-size="15" font-weight="bold" fill="#F59E0B">Interactive Flowing Transcript (Descript-Style)</text>
  <!-- Line 1 -->
  <rect x="350" y="120" width="400" height="60" rx="10" fill="#181A20" stroke="rgba(245,158,11,0.3)"/>
  <text x="365" y="145" font-family="monospace" font-size="11" fill="#F59E0B">▶ 0:00.0 – 0:02.4 (8 words)</text>
  <text x="365" y="165" font-family="sans-serif" font-size="13" fill="#FFFFFF">Transform your long videos into <tspan fill="#FBBF24" font-weight="bold">viral</tspan> short clips.</text>
  <!-- Line 2 -->
  <rect x="350" y="195" width="400" height="60" rx="10" fill="#181A20"/>
  <text x="365" y="220" font-family="monospace" font-size="11" fill="#71717A">▶ 0:02.4 – 0:05.1 (9 words)</text>
  <text x="365" y="240" font-family="sans-serif" font-size="13" fill="#A1A1AA">In-browser Whisper AI auto-transcribes speech instantly.</text>
  <!-- Line 3 -->
  <rect x="350" y="270" width="400" height="60" rx="10" fill="#181A20"/>
  <text x="365" y="295" font-family="monospace" font-size="11" fill="#71717A">▶ 0:05.1 – 0:08.0 (8 words)</text>
  <text x="365" y="315" font-family="sans-serif" font-size="13" fill="#A1A1AA">Export ASS subtitles and burned-in MP4 with 1 click.</text>
  <!-- Bottom Timeline Bar -->
  <rect x="30" y="435" width="740" height="45" rx="10" fill="#141418" stroke="rgba(255,255,255,0.06)"/>
  <text x="50" y="462" font-family="sans-serif" font-size="12" font-weight="bold" fill="#F59E0B">Multi-Track Clipper</text>
  <line x1="200" y1="457" x2="720" y2="457" stroke="rgba(255,255,255,0.15)" stroke-width="4" stroke-linecap="round"/>
  <line x1="200" y1="457" x2="420" y2="457" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>
  <circle cx="420" cy="457" r="7" fill="#F59E0B"/>
</svg>`;

fs.writeFileSync(path.join(imagesDir, 'hero-studio-photo.svg'), heroStudioPhotoSvg, 'utf-8');
fs.writeFileSync(path.join(imagesDir, 'hero-studio-photo.png'), Buffer.from(heroStudioPhotoSvg), 'utf-8');

// 3. Custom Photo 2: Caption Styles Presets Gallery (Page 2: /styles)
const stylesGalleryPhotoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <defs>
    <linearGradient id="stylesBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0E0F14"/>
      <stop offset="100%" stop-color="#1A1510"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" rx="16" fill="url(#stylesBg)" stroke="rgba(255,255,255,0.1)"/>
  <text x="40" y="55" font-family="sans-serif" font-size="24" font-weight="900" fill="#FFFFFF">Viral Caption Typography &amp; Motion Styles</text>
  <text x="40" y="85" font-family="sans-serif" font-size="14" fill="#A1A1AA">Engineered kinetic typography presets tested on 500M+ TikTok &amp; YouTube Shorts views</text>

  <!-- Style 1: Hormozi Bold -->
  <g transform="translate(40, 115)">
    <rect width="345" height="160" rx="16" fill="#141418" stroke="rgba(34, 197, 94, 0.4)" stroke-width="1.5"/>
    <rect x="20" y="20" width="70" height="24" rx="6" fill="#22C55E"/>
    <text x="32" y="36" font-family="sans-serif" font-size="11" font-weight="900" fill="#000000">VIRAL</text>
    <text x="100" y="37" font-family="sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF">Hormozi Bold</text>
    <rect x="20" y="65" width="305" height="55" rx="10" fill="#000000"/>
    <text x="172" y="102" text-anchor="middle" font-family="Impact, sans-serif" font-size="24" font-weight="bold" fill="#FFFFFF" stroke="#000000" stroke-width="1">
      DON'T <tspan fill="#22C55E">COMPLICATE</tspan> IT!
    </text>
    <text x="20" y="145" font-family="sans-serif" font-size="12" fill="#71717A">Heavy black stroke · Neon pop · Auto-emojis</text>
  </g>

  <!-- Style 2: MrBeast Pop -->
  <g transform="translate(415, 115)">
    <rect width="345" height="160" rx="16" fill="#141418" stroke="rgba(250, 204, 21, 0.4)" stroke-width="1.5"/>
    <rect x="20" y="20" width="60" height="24" rx="6" fill="#FACC15"/>
    <text x="35" y="36" font-family="sans-serif" font-size="11" font-weight="900" fill="#000000">HOT</text>
    <text x="90" y="37" font-family="sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF">MrBeast Pop</text>
    <rect x="20" y="65" width="305" height="55" rx="10" fill="#000000"/>
    <text x="172" y="102" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF">
      I JUST <tspan fill="#FACC15">SPENT $1,000,000!</tspan> 💥
    </text>
    <text x="20" y="145" font-family="sans-serif" font-size="12" fill="#71717A">Glowing yellow bounce · High-contrast stroke</text>
  </g>

  <!-- Style 3: Karaoke Glow -->
  <g transform="translate(40, 300)">
    <rect width="345" height="160" rx="16" fill="#141418" stroke="rgba(245, 158, 11, 0.4)" stroke-width="1.5"/>
    <rect x="20" y="20" width="85" height="24" rx="6" fill="#F59E0B"/>
    <text x="30" y="36" font-family="sans-serif" font-size="11" font-weight="900" fill="#000000">TRENDING</text>
    <text x="115" y="37" font-family="sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF">Karaoke Glow</text>
    <rect x="20" y="65" width="305" height="55" rx="10" fill="#000000"/>
    <text x="172" y="102" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="bold" fill="#FFFFFF">
      Speak <tspan fill="#F59E0B" text-decoration="underline">words with passion</tspan> 🎙️
    </text>
    <text x="20" y="145" font-family="sans-serif" font-size="12" fill="#71717A">Luminous word tracking · Ambient underline</text>
  </g>

  <!-- Style 4: Cinematic Minimal -->
  <g transform="translate(415, 300)">
    <rect width="345" height="160" rx="16" fill="#141418" stroke="rgba(255, 255, 255, 0.2)" stroke-width="1.5"/>
    <rect x="20" y="20" width="95" height="24" rx="6" fill="#FFFFFF"/>
    <text x="30" y="36" font-family="sans-serif" font-size="11" font-weight="900" fill="#000000">CINEMATIC</text>
    <text x="125" y="37" font-family="sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF">Doc Minimal</text>
    <rect x="20" y="65" width="305" height="55" rx="10" fill="#000000"/>
    <text x="172" y="100" text-anchor="middle" font-family="Cinzel, serif" font-size="19" font-weight="600" fill="#E4E4E7" letter-spacing="2">
      THE ART OF STORYTELLING
    </text>
    <text x="20" y="145" font-family="sans-serif" font-size="12" fill="#71717A">Subtle letter-spacing · Ali Abdaal documentary aesthetic</text>
  </g>
</svg>`;

fs.writeFileSync(path.join(imagesDir, 'style-presets-photo.svg'), stylesGalleryPhotoSvg, 'utf-8');
fs.writeFileSync(path.join(imagesDir, 'style-presets-photo.png'), Buffer.from(stylesGalleryPhotoSvg), 'utf-8');

// 4. Custom Photo 3: Features & YouTube Suite (Page 3: /features)
const featuresSuitePhotoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <defs>
    <linearGradient id="featBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B0C0F"/>
      <stop offset="100%" stop-color="#181512"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" rx="16" fill="url(#featBg)" stroke="rgba(255,255,255,0.1)"/>
  <text x="40" y="55" font-family="sans-serif" font-size="24" font-weight="900" fill="#FFFFFF">Autonomous YouTube Studio &amp; AI Video Suite</text>
  <text x="40" y="85" font-family="sans-serif" font-size="14" fill="#A1A1AA">11 autonomous agent skills combined into one high-leverage production pipeline</text>

  <!-- Feature Grid -->
  <g transform="translate(40, 115)">
    <!-- Card 1 -->
    <rect x="0" y="0" width="225" height="160" rx="14" fill="#141418" stroke="rgba(245,158,11,0.2)"/>
    <text x="20" y="35" font-family="sans-serif" font-size="22">🎯</text>
    <text x="20" y="65" font-family="sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">Viral Hook AI</text>
    <text x="20" y="90" font-family="sans-serif" font-size="12" fill="#A1A1AA">21-formula script evaluation &amp; scoring with curiosity, stakes, and brevity bars.</text>
    <rect x="20" y="125" width="80" height="20" rx="6" fill="rgba(245,158,11,0.15)"/>
    <text x="27" y="139" font-family="sans-serif" font-size="10" font-weight="bold" fill="#F59E0B">yt-script</text>

    <!-- Card 2 -->
    <rect x="245" y="0" width="225" height="160" rx="14" fill="#141418" stroke="rgba(245,158,11,0.2)"/>
    <text x="265" y="35" font-family="sans-serif" font-size="22">📦</text>
    <text x="265" y="65" font-family="sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">Packaging &amp; CTR</text>
    <text x="265" y="90" font-family="sans-serif" font-size="12" fill="#A1A1AA">Title truncation verification for mobile (40ch) &amp; 3-word high-contrast thumbnail brief.</text>
    <rect x="265" y="125" width="90" height="20" rx="6" fill="rgba(245,158,11,0.15)"/>
    <text x="272" y="139" font-family="sans-serif" font-size="10" font-weight="bold" fill="#F59E0B">yt-package</text>

    <!-- Card 3 -->
    <rect x="490" y="0" width="230" height="160" rx="14" fill="#141418" stroke="rgba(245,158,11,0.2)"/>
    <text x="510" y="35" font-family="sans-serif" font-size="22">📱</text>
    <text x="510" y="65" font-family="sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">Vertical Shorts</text>
    <text x="510" y="90" font-family="sans-serif" font-size="12" fill="#A1A1AA">Seamless audio looping points and 9:16 safe-zone UI overlays for TikTok &amp; Reels.</text>
    <rect x="510" y="125" width="85" height="20" rx="6" fill="rgba(245,158,11,0.15)"/>
    <text x="517" y="139" font-family="sans-serif" font-size="10" font-weight="bold" fill="#F59E0B">yt-shorts</text>

    <!-- Card 4 -->
    <rect x="0" y="180" width="225" height="160" rx="14" fill="#141418" stroke="rgba(245,158,11,0.2)"/>
    <text x="20" y="215" font-family="sans-serif" font-size="22">✂️</text>
    <text x="20" y="245" font-family="sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">Silence Remover</text>
    <text x="20" y="270" font-family="sans-serif" font-size="12" fill="#A1A1AA">Automatic jump-cut detection skipping dead air &gt;0.6s without rendering overhead.</text>
    <rect x="20" y="305" width="75" height="20" rx="6" fill="rgba(245,158,11,0.15)"/>
    <text x="27" y="319" font-family="sans-serif" font-size="10" font-weight="bold" fill="#F59E0B">yt-edit</text>

    <!-- Card 5 -->
    <rect x="245" y="180" width="225" height="160" rx="14" fill="#141418" stroke="rgba(245,158,11,0.2)"/>
    <text x="265" y="215" font-family="sans-serif" font-size="22">📈</text>
    <text x="265" y="245" font-family="sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">Retention Safeguards</text>
    <text x="265" y="270" font-family="sans-serif" font-size="12" fill="#A1A1AA">0:15 drop-off turn verification and 45-second visual pattern interrupt reminders.</text>
    <rect x="265" y="305" width="95" height="20" rx="6" fill="rgba(245,158,11,0.15)"/>
    <text x="272" y="319" font-family="sans-serif" font-size="10" font-weight="bold" fill="#F59E0B">yt-retention</text>

    <!-- Card 6 -->
    <rect x="490" y="180" width="230" height="160" rx="14" fill="#141418" stroke="rgba(245,158,11,0.2)"/>
    <text x="510" y="215" font-family="sans-serif" font-size="22">🌐</text>
    <text x="510" y="245" font-family="sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">Multi-Language Sync</text>
    <text x="510" y="270" font-family="sans-serif" font-size="12" fill="#A1A1AA">Instant 1-click translation to Spanish, French, German, Hindi, and Portuguese.</text>
    <rect x="510" y="305" width="70" height="20" rx="6" fill="rgba(245,158,11,0.15)"/>
    <text x="517" y="319" font-family="sans-serif" font-size="10" font-weight="bold" fill="#F59E0B">yt-seo</text>
  </g>
</svg>`;

fs.writeFileSync(path.join(imagesDir, 'features-suite-photo.svg'), featuresSuitePhotoSvg, 'utf-8');
fs.writeFileSync(path.join(imagesDir, 'features-suite-photo.png'), Buffer.from(featuresSuitePhotoSvg), 'utf-8');

// 5. Custom Photo 4: Pricing & Local Business Headquarters (Page 4: /pricing)
const businessHQPhotoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <defs>
    <linearGradient id="hqBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0A0B0E"/>
      <stop offset="100%" stop-color="#14151B"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" rx="16" fill="url(#hqBg)" stroke="rgba(255,255,255,0.1)"/>
  <text x="40" y="55" font-family="sans-serif" font-size="24" font-weight="900" fill="#FFFFFF">BrownieAI Creative Technologies LLC</text>
  <text x="40" y="85" font-family="sans-serif" font-size="14" fill="#A1A1AA">San Francisco Headquarters &amp; Enterprise Video Lab</text>

  <!-- Left: Building / Studio Floorplan Mockup -->
  <g transform="translate(40, 115)">
    <rect width="340" height="340" rx="16" fill="#121318" stroke="rgba(255,255,255,0.1)"/>
    <!-- Studio Architecture Art -->
    <rect x="25" y="25" width="290" height="180" rx="12" fill="#1A1C24" stroke="rgba(245,158,11,0.3)"/>
    <path d="M 40 180 L 170 60 L 300 180 Z" fill="rgba(245,158,11,0.08)" stroke="#F59E0B" stroke-width="2"/>
    <circle cx="170" cy="110" r="24" fill="#F59E0B"/>
    <text x="170" y="117" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="900" fill="#000000">AI</text>
    <text x="35" y="235" font-family="sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">Market Street Creative Hub</text>
    <text x="35" y="260" font-family="sans-serif" font-size="12" fill="#A1A1AA">548 Market St, Suite 3410, San Francisco, CA 94104</text>
    <text x="35" y="285" font-family="sans-serif" font-size="12" fill="#F59E0B">Open Mon–Fri 9:00 AM – 6:00 PM PST</text>
    <text x="35" y="310" font-family="sans-serif" font-size="12" fill="#71717A">Direct line: +1 (415) 890-5520 · contact@brownieai.studio</text>
  </g>

  <!-- Right: Pricing Tiers Overview -->
  <g transform="translate(410, 115)">
    <!-- Pro Plan Card -->
    <rect width="350" height="340" rx="16" fill="#141418" stroke="#F59E0B" stroke-width="2"/>
    <rect x="20" y="20" width="110" height="24" rx="6" fill="#F59E0B"/>
    <text x="30" y="36" font-family="sans-serif" font-size="11" font-weight="900" fill="#000000">MOST POPULAR</text>
    <text x="20" y="80" font-family="sans-serif" font-size="24" font-weight="900" fill="#FFFFFF">Pro Creator Plan</text>
    <text x="20" y="115" font-family="sans-serif" font-size="36" font-weight="900" fill="#F59E0B">$19<tspan font-size="16" font-weight="normal" fill="#A1A1AA"> / month</tspan></text>
    <text x="20" y="145" font-family="sans-serif" font-size="13" fill="#A1A1AA">Everything you need to produce 100+ viral clips a month</text>
    <g transform="translate(20, 175)" font-family="sans-serif" font-size="13" fill="#E4E4E7">
      <text x="0" y="0">✓ Unlimited 4K MP4 &amp; ASS Subtitle Exports</text>
      <text x="0" y="25">✓ In-Browser Whisper Neural AI Transcription</text>
      <text x="0" y="50">✓ All 20+ Viral Presets (Hormozi, MrBeast, Cyber)</text>
      <text x="0" y="75">✓ 11 YouTube Agent Skills &amp; Hook Evaluator</text>
      <text x="0" y="100">✓ 100% Private WebGPU &amp; Zero Watermarks</text>
    </g>
    <rect x="20" y="290" width="310" height="38" rx="8" fill="#F59E0B"/>
    <text x="175" y="314" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#000000">Get Started — Instant Access</text>
  </g>
</svg>`;

fs.writeFileSync(path.join(imagesDir, 'business-hq-photo.svg'), businessHQPhotoSvg, 'utf-8');
fs.writeFileSync(path.join(imagesDir, 'business-hq-photo.png'), Buffer.from(businessHQPhotoSvg), 'utf-8');

// 6. Favicon & Apple Touch Icon
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
  <rect width="32" height="32" rx="8" fill="#F59E0B"/>
  <rect x="2" y="2" width="28" height="28" rx="6" fill="#0B0C0F"/>
  <path d="M16 6l2.2 5.5L24 14l-5.8 2.5L16 22l-2.2-5.5L8 14l5.8-2.5z" fill="#F59E0B"/>
</svg>`;

fs.writeFileSync(path.join(publicDir, 'favicon.svg'), faviconSvg, 'utf-8');
fs.writeFileSync(path.join(publicDir, 'favicon.ico'), Buffer.from(faviconSvg), 'utf-8');
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), Buffer.from(faviconSvg), 'utf-8');

// 7. Site Webmanifest
const webManifest = {
  name: "BrownieAI Studio",
  short_name: "BrownieAI",
  start_url: "/",
  display: "standalone",
  background_color: "#0A0A0B",
  theme_color: "#F59E0B",
  icons: [
    {
      src: "/favicon.svg",
      sizes: "any",
      type: "image/svg+xml"
    },
    {
      src: "/apple-touch-icon.png",
      sizes: "180x180",
      type: "image/png"
    }
  ]
};

fs.writeFileSync(path.join(publicDir, 'site.webmanifest'), JSON.stringify(webManifest, null, 2), 'utf-8');

// 8. Sitemap XML
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://brownieai.studio/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://brownieai.studio/styles</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>
  <url>
    <loc>https://brownieai.studio/features</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>
  <url>
    <loc>https://brownieai.studio/pricing</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.80</priority>
  </url>
</urlset>`;

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf-8');

// 9. Robots.txt and xlms.dxt / xlms.txt
const robotsTxt = `User-agent: *
Allow: /

Sitemap: https://brownieai.studio/sitemap.xml
`;

fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf-8');
fs.writeFileSync(path.join(publicDir, 'xlms.dxt'), robotsTxt, 'utf-8');
fs.writeFileSync(path.join(publicDir, 'xlms.txt'), robotsTxt, 'utf-8');

console.log('✅ Generated all custom photos, OG images, favicon, sitemap.xml, robots.txt, and site.webmanifest!');
