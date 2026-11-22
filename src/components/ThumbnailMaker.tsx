import React, { useState, useMemo } from 'react';
import { Word, ThumbnailConcept, AIHook } from '../types/studio';
import { MOCK_HOOKS, MOCK_THUMBNAILS } from '../data/presets';
import { Wand2, Copy, Check, Sparkles, Image as ImageIcon, Download, Video, Palette, Type, RefreshCw, Share2, Hash } from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateSocialPosts, SocialPostsPackage } from '../services/socialCopyGenerator';

interface ThumbnailMakerProps {
  videoUrl?: string | null;
  words?: Word[];
  currentTime?: number;
}

// Gradient color stops for the 4 creator styles
function getGradientColors(id: string): [string, string] {
  switch (id) {
    case 't1': // Bold Impact
      return ['#D97706', '#140A02'];
    case 't2': // High Contrast
      return ['#7C3AED', '#0A0E1A'];
    case 't3': // Minimal Luxury
      return ['#059669', '#04100A'];
    case 't4': // Cyber Glow
      return ['#DB2777', '#0F0B26'];
    default:
      return ['#D97706', '#140A02'];
  }
}

// Text accent color for the 4 creator styles
function getHeadlineColor(id: string): string {
  switch (id) {
    case 't1':
      return '#FDE047'; // Neon gold
    case 't2':
      return '#FFFFFF'; // Pure white
    case 't3':
      return '#6EE7B7'; // Soft mint emerald
    case 't4':
      return '#F472B6'; // Neon pink
    default:
      return '#FFFFFF';
  }
}

// Word wrap helper for canvas
function wrapAndDrawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  strokeWidth: number
) {
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = words[0] || '';

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    const testLine = currentLine + ' ' + word;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  lines.push(currentLine);

  const startY = y - ((lines.length - 1) * lineHeight) / 2;

  lines.forEach((line, index) => {
    const lineY = startY + index * lineHeight;
    if (strokeWidth > 0) {
      ctx.strokeText(line, x, lineY);
    }
    ctx.fillText(line, x, lineY);
  });
}

// Render 1080x1920 high-resolution vertical thumbnail PNG
async function generateThumbnailBlob(
  concept: ThumbnailConcept,
  videoUrl: string | null | undefined,
  useVideoFrame: boolean,
  headlineText: string,
  subtitleText: string,
  captureTime: number = 0.5
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d')!;

  let hasVideoFrame = false;

  // 1. Optional Video Frame Capture
  if (useVideoFrame && videoUrl) {
    try {
      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.src = videoUrl;
      video.currentTime = Math.max(0.1, captureTime);

      await new Promise<void>((resolve, reject) => {
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked);
          resolve();
        };
        video.addEventListener('seeked', onSeeked);
        video.addEventListener('error', () => reject());
        video.load();
        setTimeout(resolve, 2000); // 2s fallback timeout
      });

      if (video.videoWidth > 0 && video.videoHeight > 0) {
        const scale = Math.max(1080 / video.videoWidth, 1920 / video.videoHeight);
        const w = video.videoWidth * scale;
        const h = video.videoHeight * scale;
        const x = (1080 - w) / 2;
        const y = (1920 - h) / 2;
        ctx.drawImage(video, x, y, w, h);
        hasVideoFrame = true;

        // Dark gradient vignette so high-contrast typography pops
        const overlay = ctx.createLinearGradient(0, 0, 0, 1920);
        overlay.addColorStop(0, 'rgba(0, 0, 0, 0.40)');
        overlay.addColorStop(0.5, 'rgba(0, 0, 0, 0.55)');
        overlay.addColorStop(1, 'rgba(0, 0, 0, 0.92)');
        ctx.fillStyle = overlay;
        ctx.fillRect(0, 0, 1080, 1920);
      }
    } catch (e) {
      console.warn('Video frame capture notice:', e);
    }
  }

  // Fallback to high-res creator gradient
  if (!hasVideoFrame) {
    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    const [c1, c2] = getGradientColors(concept.id);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);
  }

  // 2. Style Category Pill Badge
  const badgeY = 240;
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 15;
  ctx.beginPath();
  ctx.roundRect(80, badgeY, 320, 64, 16);
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(concept.style.toUpperCase(), 240, badgeY + 32);
  ctx.restore();

  // 3. Massive Viral Headline Text
  ctx.save();
  ctx.fillStyle = getHeadlineColor(concept.id);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 14;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 25;
  ctx.shadowOffsetY = 10;
  ctx.font = '900 110px Montserrat, Impact, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  wrapAndDrawText(ctx, headlineText.toUpperCase(), 540, 1380, 920, 125, 14);
  ctx.restore();

  // 4. Subtitle Text
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 8;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  wrapAndDrawText(ctx, subtitleText, 540, 1640, 920, 68, 8);
  ctx.restore();

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob!), 'image/png');
  });
}

export const ThumbnailMaker: React.FC<ThumbnailMakerProps> = ({
  videoUrl,
  words = [],
  currentTime = 0
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadSuccessId, setDownloadSuccessId] = useState<string | null>(null);

  // User customizable headline & subtitle
  const [customHeadline, setCustomHeadline] = useState<string>('');
  const [customSubtitle, setCustomSubtitle] = useState<string>('');
  const [useVideoFrame, setUseVideoFrame] = useState<boolean>(true);
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<'tiktok' | 'instagram' | 'linkedin' | 'twitter'>('tiktok');

  const transcriptText = useMemo(() => words.map(w => w.word).join(' '), [words]);
  const socialPosts = useMemo(() => generateSocialPosts(transcriptText), [transcriptText]);

  const handleCopySocialPost = (platform: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPlatform(platform);
    setTimeout(() => setCopiedPlatform(null), 2000);
  };

  // Generate dynamic hook from user's actual video transcript if available
  const dynamicSpokenHook: AIHook | null = React.useMemo(() => {
    if (!words || words.length === 0) return null;
    const snippet = words.slice(0, 9).map(w => w.word).join(' ');
    return {
      id: 'h_dyn',
      text: `${snippet}...`,
      score: 99,
      category: 'From Your Video'
    };
  }, [words]);

  const allHooks = dynamicSpokenHook ? [dynamicSpokenHook, ...MOCK_HOOKS.slice(0, 3)] : MOCK_HOOKS;

  const handleCopyHook = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSuggestFromTranscript = () => {
    if (words && words.length > 0) {
      const topWords = words.slice(0, 4).map(w => w.word.toUpperCase()).join(' ');
      const subWords = words.slice(4, 10).map(w => w.word).join(' ');
      setCustomHeadline(topWords);
      setCustomSubtitle(subWords);
    }
  };

  const handleDownloadThumbnail = async (thumb: ThumbnailConcept) => {
    setDownloadingId(thumb.id);
    try {
      const finalHeadline = customHeadline.trim() || thumb.title;
      const finalSubtitle = customSubtitle.trim() || thumb.subtitle;

      const blob = await generateThumbnailBlob(
        thumb,
        videoUrl,
        useVideoFrame,
        finalHeadline,
        finalSubtitle,
        currentTime
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const cleanStyle = thumb.style.toLowerCase().replace(/[^a-z0-9]/g, '_');
      link.download = `brownieAI_${cleanStyle}_thumbnail.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 5000);

      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 }
      });

      setDownloadSuccessId(thumb.id);
      setTimeout(() => setDownloadSuccessId(null), 3000);
    } catch (err) {
      console.error('Thumbnail generation failed:', err);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4">
      {/* Top AI Hooks Section */}
      <div className="glass-panel rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Wand2 className="h-5 w-5 text-brownie-400" /> AI Hook Line Generator
            </h3>
            <p className="text-xs text-white/50 mt-0.5">
              High-converting opening lines to hook viewers in the first 3 seconds of your Short or Reel.
            </p>
          </div>
          <span className="bg-brownie-500/10 border border-brownie-500/20 text-brownie-400 font-bold text-xs px-3 py-1 rounded-full flex items-center gap-1 font-mono">
            <Sparkles className="h-3.5 w-3.5" /> High Retention
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {allHooks.map((hook) => (
            <div
              key={hook.id}
              className="bg-[#0A0A0B] border border-white/5 rounded-xl p-4 hover:border-white/20 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-brownie-400 uppercase tracking-wider bg-brownie-500/10 px-2 py-0.5 rounded border border-brownie-500/20">
                    {hook.category}
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {hook.score}% Virality Score
                  </span>
                </div>
                <p className="text-xs font-semibold text-white/90 leading-relaxed">
                  "{hook.text}"
                </p>
              </div>

              <button
                onClick={() => handleCopyHook(hook.id, hook.text)}
                className="mt-3 flex items-center justify-center gap-1.5 w-full bg-[#1C1C1F] hover:bg-[#242428] border border-white/5 text-xs font-semibold text-white/80 hover:text-white py-1.5 rounded-lg transition-colors"
              >
                {copiedId === hook.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied to Clipboard
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-brownie-400" /> Copy Hook
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* AI Thumbnail Cover Concepts & Customizer */}
      <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-3 gap-2">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-brownie-400" /> AI Thumbnail Cover Concepts (9:16 PNG)
            </h3>
            <p className="text-xs text-white/50 mt-0.5">
              Click any style to generate and download a crisp 1080×1920 vertical cover for Shorts & Reels.
            </p>
          </div>

          {/* Video Frame Toggle */}
          <div className="flex items-center gap-2 bg-[#0A0A0B] border border-white/10 px-3 py-1.5 rounded-xl">
            <input
              type="checkbox"
              id="toggle-video-frame"
              checked={useVideoFrame}
              onChange={(e) => setUseVideoFrame(e.target.checked)}
              className="accent-brownie-500 cursor-pointer h-3.5 w-3.5"
            />
            <label htmlFor="toggle-video-frame" className="text-xs text-white/80 cursor-pointer flex items-center gap-1 font-medium">
              <Video className="h-3.5 w-3.5 text-brownie-400" /> Use Video Freeze-Frame
            </label>
          </div>
        </div>

        {/* Live Text Customizer Bar */}
        <div className="p-3 bg-[#0A0A0B] border border-white/5 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white/70 flex items-center gap-1.5">
              <Type className="h-3.5 w-3.5 text-brownie-400" /> Customize Cover Text:
            </span>
            {words && words.length > 0 && (
              <button
                onClick={handleSuggestFromTranscript}
                className="text-brownie-400 hover:text-brownie-300 text-[11px] font-semibold flex items-center gap-1 hover:underline"
              >
                <RefreshCw className="h-3 w-3" /> Auto-Fill from Video
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={customHeadline}
              onChange={(e) => setCustomHeadline(e.target.value)}
              placeholder="Main Headline (e.g. SECRET AI TOOL)"
              className="bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-brownie-500"
            />
            <input
              type="text"
              value={customSubtitle}
              onChange={(e) => setCustomSubtitle(e.target.value)}
              placeholder="Subtitle (e.g. 10X Your Views in 1-Click)"
              className="bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-brownie-500"
            />
          </div>
        </div>

        {/* 4 Creator Thumbnail Mockup Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {MOCK_THUMBNAILS.map((thumb) => {
            const displayTitle = customHeadline.trim() || thumb.title;
            const displaySub = customSubtitle.trim() || thumb.subtitle;
            const isDownloading = downloadingId === thumb.id;
            const isDownloaded = downloadSuccessId === thumb.id;

            return (
              <div
                key={thumb.id}
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#0A0A0B] transition-all hover:scale-[1.02] hover:border-brownie-500 shadow-lg flex flex-col justify-between"
              >
                {/* Visual Cover Preview */}
                <div className={`h-52 w-full bg-gradient-to-br ${thumb.bgGradient} flex flex-col justify-between p-4 relative`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black bg-white/95 px-2 py-0.5 rounded shadow-sm">
                      {thumb.style}
                    </span>
                    {useVideoFrame && (
                      <span className="text-[9px] font-mono font-semibold bg-black/60 text-white/80 px-1.5 py-0.5 rounded border border-white/10">
                        +Video Frame
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-base font-black text-amber-300 uppercase tracking-tight leading-tight drop-shadow-md">
                      {displayTitle}
                    </h4>
                    <p className="text-xs font-bold text-white drop-shadow truncate">
                      {displaySub}
                    </p>
                  </div>
                </div>

                {/* Real Download Action */}
                <div className="p-2.5 bg-[#121419] text-center border-t border-white/10">
                  <button
                    onClick={() => handleDownloadThumbnail(thumb)}
                    disabled={isDownloading}
                    className={`w-full flex items-center justify-center gap-1.5 text-xs font-bold py-1.5 rounded-lg transition-all ${
                      isDownloaded
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : isDownloading
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 cursor-wait'
                        : 'bg-white/5 hover:bg-brownie-500 hover:text-black text-brownie-400 border border-white/10'
                    }`}
                  >
                    {isDownloaded ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" /> Saved PNG!
                      </>
                    ) : isDownloading ? (
                      <>
                        <Sparkles className="h-3.5 w-3.5 animate-spin" /> Rendering...
                      </>
                    ) : (
                      <>
                        <Download className="h-3.5 w-3.5" /> Download PNG
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cross-Platform Social Media Copy & Hashtag Generator */}
      <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-3 gap-2">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Share2 className="h-5 w-5 text-brownie-400" /> Viral Social Media Copy & Hashtags
            </h3>
            <p className="text-xs text-white/50 mt-0.5">
              Platform-tailored captions and trending hashtags automatically generated from your video content.
            </p>
          </div>

          {/* Platform Tabs Switcher */}
          <div className="flex items-center gap-1 bg-[#0A0A0B] border border-white/10 p-1 rounded-xl">
            <button
              onClick={() => setSelectedPlatform('tiktok')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedPlatform === 'tiktok'
                  ? 'bg-brownie-500 text-black font-bold shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              TikTok
            </button>
            <button
              onClick={() => setSelectedPlatform('instagram')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedPlatform === 'instagram'
                  ? 'bg-brownie-500 text-black font-bold shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Reels
            </button>
            <button
              onClick={() => setSelectedPlatform('linkedin')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedPlatform === 'linkedin'
                  ? 'bg-brownie-500 text-black font-bold shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              LinkedIn
            </button>
            <button
              onClick={() => setSelectedPlatform('twitter')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedPlatform === 'twitter'
                  ? 'bg-brownie-500 text-black font-bold shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              X (Twitter)
            </button>
          </div>
        </div>

        {/* Active Platform Copy Display */}
        <div className="bg-[#0A0A0B] border border-white/5 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase text-brownie-400 flex items-center gap-1.5">
              <Hash className="h-3.5 w-3.5" />
              {selectedPlatform.toUpperCase()} Ready-to-Post Copy
            </span>
            <button
              onClick={() => {
                const text = selectedPlatform === 'tiktok' 
                  ? socialPosts.tiktok.fullPostText
                  : selectedPlatform === 'instagram'
                  ? socialPosts.instagram.fullPostText
                  : selectedPlatform === 'linkedin'
                  ? socialPosts.linkedin.fullPostText
                  : socialPosts.twitter.tweetText;
                handleCopySocialPost(selectedPlatform, text);
              }}
              className="flex items-center gap-1.5 bg-brownie-500/20 hover:bg-brownie-500/30 text-brownie-300 border border-brownie-500/40 text-xs font-bold px-3 py-1 rounded-lg transition-all"
            >
              {copiedPlatform === selectedPlatform ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copiedPlatform === selectedPlatform ? 'Copied Post!' : 'Copy Full Post'}</span>
            </button>
          </div>

          <div className="bg-black/50 border border-white/5 rounded-lg p-3.5 text-xs text-white/90 font-mono whitespace-pre-line leading-relaxed">
            {selectedPlatform === 'tiktok' && socialPosts.tiktok.fullPostText}
            {selectedPlatform === 'instagram' && socialPosts.instagram.fullPostText}
            {selectedPlatform === 'linkedin' && socialPosts.linkedin.fullPostText}
            {selectedPlatform === 'twitter' && socialPosts.twitter.tweetText}
          </div>
        </div>
      </div>
    </div>
  );
};
