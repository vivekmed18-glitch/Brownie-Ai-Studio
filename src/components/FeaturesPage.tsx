import React from 'react';
import { Sparkles, Youtube, Scissors, Volume2, Globe, Flame, Shield, ArrowRight, Zap, Play, CheckCircle2 } from 'lucide-react';

interface FeaturesPageProps {
  onOpenYouTubeStudio: () => void;
  onNavigate: (route: 'studio' | 'styles' | 'features' | 'pricing') => void;
}

export const FeaturesPage: React.FC<FeaturesPageProps> = ({ onOpenYouTubeStudio, onNavigate }) => {
  const agentSkills = [
    {
      skill: 'yt-script',
      title: '21-Formula Viral Hook Engine',
      description: 'Scores opening hooks on 5 dimensions (Curiosity, Stakes, Address, Specificity, Brevity) and outputs a beat-by-beat teleprompter.',
      icon: '🎯'
    },
    {
      skill: 'yt-package',
      title: 'Title & Thumbnail Pairings',
      description: 'Evaluates 40-character mobile feed and 60-character desktop limits with 3-word high-contrast thumbnail briefs.',
      icon: '📦'
    },
    {
      skill: 'yt-shorts',
      title: 'Vertical Short & Seamless Loops',
      description: 'Finds the viral excerpt within long-form video, marks 9:16 safe zones, and generates seamless loop closing lines.',
      icon: '📱'
    },
    {
      skill: 'yt-chapters',
      title: 'YouTube-Compliant Chapters',
      description: 'Generates formatted timestamps (starting at 00:00, >=3 chapters, each >=10s apart) ready to paste into video descriptions.',
      icon: '📑'
    },
    {
      skill: 'yt-seo',
      title: 'Search SEO & Front-Loaded Tags',
      description: 'Generates search-intent video descriptions, comma-separated targeted tags, and trending niche hashtags.',
      icon: '🔍'
    },
    {
      skill: 'yt-edit',
      title: 'Edit Decision List & Pacing',
      description: 'Detects dead-air pauses >0.6s and provides jump-cut trimming and B-roll visual swap cues.',
      icon: '✂️'
    },
    {
      skill: 'yt-retention',
      title: 'Audience Retention Safeguards',
      description: 'Verifies the 0:15 opening turn to eliminate greeting cliffs and schedules 45-second pattern interrupts.',
      icon: '📈'
    },
    {
      skill: 'yt-comment',
      title: 'Pinned Comment Triage',
      description: 'Drafts high-engagement conversation starters and canned responses for questions, praise, and skeptic objections.',
      icon: '💬'
    },
    {
      skill: 'yt-viral',
      title: 'Virality Multiplier Formulas',
      description: 'Identifies why a specific content angle beats the channel median view velocity instead of relying on baseline subs.',
      icon: '🚀'
    },
    {
      skill: 'yt-plan',
      title: '7-Day Repurposing Cascade',
      description: 'Maps one core video into 2 vertical shorts and 1 community poll distributed across the publishing week.',
      icon: '📅'
    },
    {
      skill: 'yt-audit',
      title: 'Pre-Flight Publishing Audit',
      description: 'Final 5-point verification check before upload: audio headroom, mobile title display, loop rhythm, and end screens.',
      icon: '🛡️'
    }
  ];

  return (
    <div className="space-y-12 py-2">
      {/* Page Hero with Single Clear H1 */}
      <div className="text-center max-w-4xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5E500]/15 border border-[#F5E500]/30 text-[#F5E500] text-xs font-bold">
          <Youtube className="h-3.5 w-3.5 text-[#F5E500]" />
          <span>Integrated 11 YouTube Agent Skills</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#FFF0D5] tracking-tight leading-tight">
          Autonomous YouTube Studio &amp; AI Video Engineering Suite
        </h1>
        <p className="text-sm sm:text-base text-[#FFF0D5]/70 max-w-2xl mx-auto leading-relaxed">
          From raw research notes or story drafts to a complete production-ready YouTube blueprint. Zero cloud subscription fees—everything runs locally in your browser.
        </p>
        <div className="pt-2">
          <button
            onClick={onOpenYouTubeStudio}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F5E500] hover:bg-[#FFE600] text-[#07518A] font-black text-xs shadow-lg shadow-[#F5E500]/30 transition-all hover:scale-105"
          >
            <span>Launch YouTube Studio Generator</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Featured Custom Visual Photo Showcase */}
      <div className="max-w-5xl mx-auto rounded-2xl overflow-hidden border border-[#FFF0D5]/15 shadow-2xl bg-[#042845] p-2">
        <img
          src="/images/features-suite-photo.png"
          alt="Showcase of the 11 YouTube agent skills and automated video engineering pipeline in BrownieAI Studio"
          className="w-full h-auto rounded-xl object-cover max-h-[400px]"
          loading="eager"
        />
      </div>

      {/* 11 YouTube Skills Grid */}
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="border-b border-[#FFF0D5]/15 pb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-[#FFF0D5]">The 11 Autonomous YouTube Agent Headings</h2>
            <p className="text-xs text-[#FFF0D5]/70 mt-0.5">Every blueprint section matches official YouTube creator growth benchmarks.</p>
          </div>
          <span className="text-xs font-mono font-black text-[#F5E500] bg-[#F5E500]/15 px-3 py-1 rounded-full border border-[#F5E500]/30">
            11 / 11 Automated
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {agentSkills.map((s, idx) => (
            <div
              key={s.skill}
              className="bg-[#053A63] border border-[#FFF0D5]/15 rounded-2xl p-5 hover:border-[#F5E500]/50 transition-all flex flex-col justify-between space-y-3 shadow-md"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{s.icon}</span>
                  <span className="text-[11px] font-mono text-[#F5E500] bg-[#F5E500]/15 px-2 py-0.5 rounded border border-[#F5E500]/30 font-bold">
                    {s.skill}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#FFF0D5]">
                  {idx + 1}. {s.title}
                </h3>
                <p className="text-xs text-[#FFF0D5]/70 leading-relaxed">
                  {s.description}
                </p>
              </div>

              <div className="pt-2 border-t border-[#FFF0D5]/10 flex items-center gap-1.5 text-[11px] text-[#F5E500] font-bold">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>1-Click Copy &amp; Timeline Sync</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* In-Browser Media Engines Showcase */}
      <div className="bg-[#053A63] border border-[#FFF0D5]/15 rounded-2xl p-6 sm:p-8 max-w-5xl mx-auto space-y-6 shadow-xl">
        <div>
          <h2 className="text-xl font-black text-[#FFF0D5]">Additional In-Browser Video Production Engines</h2>
          <p className="text-xs text-[#FFF0D5]/70 mt-1">Zero server upload latency. 100% private WebGPU &amp; Web Audio processing.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
            <Scissors className="h-5 w-5 text-amber-400" />
            <h4 className="text-sm font-bold text-white">Jump-Cut AI</h4>
            <p className="text-xs text-zinc-400">Removes silent pauses &gt;0.6s, compressing video to seamless speech flow.</p>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
            <Volume2 className="h-5 w-5 text-amber-400" />
            <h4 className="text-sm font-bold text-white">Sound FX Engine</h4>
            <p className="text-xs text-zinc-400">Procedural audio cues (whooshes, pops, dings) synchronized to caption entrances.</p>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
            <Globe className="h-5 w-5 text-amber-400" />
            <h4 className="text-sm font-bold text-white">Multi-Language</h4>
            <p className="text-xs text-zinc-400">Translates word timings instantly into Spanish, French, German, Hindi, and Japanese.</p>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
            <Zap className="h-5 w-5 text-amber-400" />
            <h4 className="text-sm font-bold text-white">ASS / SRT Export</h4>
            <p className="text-xs text-zinc-400">Export high-end Advanced SubStation Alpha styling for Premiere, DaVinci, and CapCut.</p>
          </div>
        </div>
      </div>

      {/* Bottom CTA & Navigation */}
      <div className="text-center space-y-4 pt-4">
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => onNavigate('studio')}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl shadow-md transition-all"
          >
            Open Studio &amp; Start Editing →
          </button>
          <button
            onClick={() => onNavigate('styles')}
            className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/10 transition-all"
          >
            Browse Caption Presets →
          </button>
        </div>
      </div>
    </div>
  );
};
