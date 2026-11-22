import React, { useState } from 'react';
import { CAPTION_STYLES } from '../data/presets';
import { CaptionStyle } from '../types/studio';
import { Sparkles, Check, Copy, ArrowRight, Layers, Flame, Star, ShieldCheck } from 'lucide-react';

interface StylesGalleryPageProps {
  onSelectAndOpenStudio: (style: CaptionStyle) => void;
  onNavigate: (route: 'studio' | 'styles' | 'features' | 'pricing') => void;
}

export const StylesGalleryPage: React.FC<StylesGalleryPageProps> = ({ onSelectAndOpenStudio, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = ['All', 'Popular', 'Creator', 'Bold', 'Minimal', 'Cinematic'];

  const filteredStyles = selectedCategory === 'All'
    ? CAPTION_STYLES
    : CAPTION_STYLES.filter(s => s.category?.toLowerCase() === selectedCategory.toLowerCase());

  const handleCopyStyleInfo = (style: CaptionStyle) => {
    const payload = JSON.stringify({
      name: style.name,
      fontFamily: style.fontFamily,
      primaryColor: style.primaryColor,
      highlightColor: style.highlightColor,
      strokeColor: style.strokeColor,
      strokeWidth: style.strokeWidth,
      textTransform: style.textTransform,
      animationStyle: style.animationStyle
    }, null, 2);

    navigator.clipboard.writeText(payload);
    setCopiedId(style.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-10 py-2">
      {/* Page Hero with Single Clear H1 */}
      <div className="text-center max-w-4xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5E500]/15 border border-[#F5E500]/30 text-[#F5E500] text-xs font-bold">
          <Sparkles className="h-3.5 w-3.5" />
          <span>20+ Production-Tested Creator Typography Presets</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#FFF0D5] tracking-tight leading-tight">
          Viral Caption Styles &amp; Kinetic Typography Presets
        </h1>
        <p className="text-sm sm:text-base text-[#FFF0D5]/70 max-w-2xl mx-auto leading-relaxed">
          Tested across 500M+ TikTok, YouTube Shorts, and Instagram Reels views. Click any style to inspect typography parameters or apply directly to your video timeline.
        </p>
      </div>

      {/* Featured Custom Visual Photo Showcase */}
      <div className="max-w-5xl mx-auto rounded-2xl overflow-hidden border border-[#FFF0D5]/15 shadow-2xl bg-[#042845] p-2">
        <img
          src="/images/style-presets-photo.png"
          alt="Visual showcase of Alex Hormozi and MrBeast viral caption typography styles on smartphone video"
          className="w-full h-auto rounded-xl object-cover max-h-[380px]"
          loading="eager"
        />
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedCategory === cat
                ? 'bg-[#F5E500] text-[#07518A] shadow-md shadow-[#F5E500]/25'
                : 'bg-[#042845] hover:bg-white/10 text-[#FFF0D5]/80 border border-[#FFF0D5]/15'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Styles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {filteredStyles.map((style) => (
          <div
            key={style.id}
            className="group relative bg-[#053A63] border border-[#FFF0D5]/15 rounded-2xl p-5 hover:border-[#F5E500]/50 transition-all duration-200 flex flex-col justify-between space-y-4 shadow-lg hover:shadow-[#F5E500]/15"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#F5E500] font-mono">
                  {style.category || 'Preset'}
                </span>
                {style.badgeText && (
                  <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-[#F5E500] text-[#07518A] shadow-sm">
                    {style.badgeText}
                  </span>
                )}
              </div>

              <h2 className="text-lg font-bold text-[#FFF0D5] group-hover:text-[#F5E500] transition-colors">
                {style.name}
              </h2>

              <p className="text-xs text-[#FFF0D5]/70 line-clamp-2">
                {style.description || 'Optimized kinetic subtitle styling with high contrast readability.'}
              </p>

              {/* Kinetic Caption Simulation Card */}
              <div className="h-28 rounded-xl bg-[#042845] border border-[#FFF0D5]/10 flex items-center justify-center p-3 relative overflow-hidden">
                <div
                  className="text-center font-bold text-xl uppercase tracking-wide select-none transition-transform group-hover:scale-105"
                  style={{
                    fontFamily: style.fontFamily,
                    color: style.primaryColor || '#FFFFFF',
                    WebkitTextStroke: style.strokeWidth ? `${style.strokeWidth / 2}px ${style.strokeColor || '#000'}` : undefined,
                    textShadow: style.shadow || '0 2px 10px rgba(0,0,0,0.8)'
                  }}
                >
                  VIRAL <span style={{ color: style.highlightColor || '#F5E500' }}>CLIPS</span> ⚡
                </div>
                <span className="absolute bottom-1.5 right-2 text-[10px] text-[#FFF0D5]/40 font-mono">
                  {style.fontFamily.split(',')[0]}
                </span>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="pt-2 border-t border-[#FFF0D5]/15 flex items-center justify-between gap-2">
              <button
                onClick={() => handleCopyStyleInfo(style)}
                className="flex items-center gap-1 text-xs text-[#FFF0D5]/70 hover:text-[#FFF0D5] px-2.5 py-1.5 rounded-lg border border-[#FFF0D5]/20 bg-white/5 transition-colors"
                title="Copy style parameters as JSON"
              >
                {copiedId === style.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#F5E500]" />
                    <span className="text-[#F5E500] font-bold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>

              <button
                onClick={() => onSelectAndOpenStudio(style)}
                className="flex items-center gap-1.5 bg-[#F5E500] hover:bg-[#FFE600] text-[#07518A] font-black text-xs px-3.5 py-1.5 rounded-lg transition-all shadow-md shadow-[#F5E500]/25 hover:scale-105"
              >
                <span>Use Preset</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Internal Navigation Section */}
      <div className="bg-[#053A63] border border-[#FFF0D5]/15 rounded-2xl p-6 text-center max-w-4xl mx-auto space-y-4 shadow-xl">
        <h3 className="text-lg font-bold text-[#FFF0D5]">Need full video production and automated hook scripts?</h3>
        <p className="text-xs text-[#FFF0D5]/70 max-w-xl mx-auto">
          Explore our autonomous 11-skill YouTube Studio suite for retention pacing, viral formulas, and subtitle extraction.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => onNavigate('features')}
            className="px-4 py-2 bg-[#042845] hover:bg-[#07518A] text-[#FFF0D5] font-semibold text-xs rounded-xl transition-all border border-[#FFF0D5]/15"
          >
            View YouTube Suite &amp; Tools →
          </button>
          <button
            onClick={() => onNavigate('pricing')}
            className="px-4 py-2 bg-[#F5E500] hover:bg-[#FFE600] text-[#07518A] font-black text-xs rounded-xl transition-all shadow-md shadow-[#F5E500]/25 hover:scale-105"
          >
            See Pricing &amp; Plans →
          </button>
        </div>
      </div>
    </div>
  );
};
