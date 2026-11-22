import React, { useState } from 'react';
import { 
  Sparkles, Youtube, Copy, Check, Film, Scissors, Share2, Hash, 
  MessageSquare, CheckCircle2, Flame, RefreshCw, Layers, Clock, 
  ArrowRight, AlertCircle, FileText, Calendar, ShieldCheck, Zap,
  TrendingUp, Eye, Sliders, Smartphone, Video
} from 'lucide-react';
import { Word } from '../types/studio';
import { 
  generateYouTubePackage, 
  YouTubePackage, 
  DEMO_PRESETS 
} from '../services/youtubePackageGenerator';

interface YouTubeStudioProps {
  currentWords?: Word[];
  onApplyScriptToEditor: (scriptText: string) => void;
}

export const YouTubeStudio: React.FC<YouTubeStudioProps> = ({
  currentWords = [],
  onApplyScriptToEditor
}) => {
  const [inputText, setInputText] = useState<string>(DEMO_PRESETS.blackOctober);
  const [format, setFormat] = useState<'short' | 'standard' | 'deepdive'>('short');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [pkg, setPkg] = useState<YouTubePackage>(() => generateYouTubePackage(DEMO_PRESETS.blackOctober, 'short'));
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [appliedNotice, setAppliedNotice] = useState<boolean>(false);

  // Copy helper with feedback
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Generate package
  const handleGenerate = () => {
    if (!inputText.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      const generated = generateYouTubePackage(inputText, format);
      setPkg(generated);
      setIsGenerating(false);
    }, 400);
  };

  // Pre-fill from current transcript
  const handleLoadFromTranscript = () => {
    if (currentWords && currentWords.length > 0) {
      const script = currentWords.map(w => w.word).join(' ');
      setInputText(script);
    }
  };

  // Apply script to BrownieAI timeline
  const handleApplyScript = () => {
    onApplyScriptToEditor(pkg.fullSpokenScript);
    setAppliedNotice(true);
    setTimeout(() => setAppliedNotice(false), 2500);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto px-4 py-6">
      {/* Top Hero Section: Story & Idea Input Card */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 shadow-2xl space-y-5 bg-[#0B0C0F]/95">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 shadow-lg shadow-red-500/10">
              <Youtube className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                YouTube Studio Blueprint Engine
                <span className="text-[10px] uppercase font-mono bg-brownie-500/10 text-brownie-400 border border-brownie-500/30 px-2 py-0.5 rounded-full font-bold">
                  11 Agent Skills Integrated
                </span>
              </h2>
              <p className="text-xs text-white/50 mt-0.5">
                Paste any raw story, article, or topic idea to generate an end-to-end viral packaging system.
              </p>
            </div>
          </div>

          {/* Quick Pre-Fill Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {currentWords.length > 0 && (
              <button
                onClick={handleLoadFromTranscript}
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5"
                title="Pull spoken words from active timeline"
              >
                <RefreshCw className="h-3 w-3 text-brownie-400" />
                <span>Current Video Transcript</span>
              </button>
            )}

            <button
              onClick={() => setInputText(DEMO_PRESETS.blackOctober)}
              className="bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 px-3 py-1.5 rounded-lg transition-all"
            >
              Demo: Black October
            </button>

            <button
              onClick={() => setInputText(DEMO_PRESETS.cartoonSignatures)}
              className="bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 px-3 py-1.5 rounded-lg transition-all"
            >
              Demo: Cartoon Secrets
            </button>
          </div>
        </div>

        {/* Text Input Area */}
        <div className="space-y-3">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={4}
            placeholder="Paste any story, article, script draft, or raw topic idea here..."
            className="w-full bg-[#121419] border border-white/10 rounded-xl p-4 text-xs text-white placeholder-white/30 focus:border-brownie-500 focus:outline-none transition-all leading-relaxed font-sans"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Format / Duration Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/50 font-medium">Format:</span>
              <div className="flex items-center gap-1 bg-[#121419] p-1 rounded-xl border border-white/10">
                <button
                  onClick={() => setFormat('short')}
                  className={`px-3 py-1 text-xs rounded-lg font-semibold transition-all ${
                    format === 'short'
                      ? 'bg-brownie-500 text-black shadow-sm font-bold'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  ⚡ Reel / Short (60s)
                </button>
                <button
                  onClick={() => setFormat('standard')}
                  className={`px-3 py-1 text-xs rounded-lg font-semibold transition-all ${
                    format === 'standard'
                      ? 'bg-brownie-500 text-black shadow-sm font-bold'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  🎬 Standard (3-5m)
                </button>
                <button
                  onClick={() => setFormat('deepdive')}
                  className={`px-3 py-1 text-xs rounded-lg font-semibold transition-all ${
                    format === 'deepdive'
                      ? 'bg-brownie-500 text-black shadow-sm font-bold'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  🔬 Deep Dive (8-12m)
                </button>
              </div>
            </div>

            {/* Primary Generate CTA */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !inputText.trim()}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 via-amber-600 to-brownie-500 hover:from-red-500 hover:to-brownie-400 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-lg shadow-red-600/20 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Zap className={`h-4 w-4 ${isGenerating ? 'animate-spin' : 'fill-current'}`} />
              <span>{isGenerating ? 'Synthesizing 11 Skills...' : '⚡ Generate Full YouTube Package'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Output Sections: The 11 Headings */}
      <div className="space-y-6">

        {/* 1. SCRIPTING & 21-FORMULA HOOKS (yt-script) */}
        <section className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-amber-400" />
              <h3 className="font-bold text-white text-base">1. Scripting & 21-Formula Hooks <span className="text-white/40 font-mono text-xs font-normal">(yt-script)</span></h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-white/50 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">
                {pkg.wordCount} words • ~{pkg.targetDuration}
              </span>
              <button
                onClick={handleApplyScript}
                className="flex items-center gap-1.5 bg-brownie-500 hover:bg-brownie-400 text-black font-bold text-xs px-3 py-1 rounded-lg transition-all shadow-md shadow-brownie-500/20"
              >
                {appliedNotice ? <Check className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
                <span>{appliedNotice ? 'Applied to Timeline!' : 'Apply Script to Timeline'}</span>
              </button>
            </div>
          </div>

          {/* Top 2 Scored Hook Panels */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-white/60">
              <span className="font-semibold text-amber-300">Top 2 Hook Winners (Evaluated Against 21 Formulas):</span>
              <span className="text-[11px] font-mono">Ranked on Specificity, Address, Stakes, Curiosity, Brevity</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pkg.topHooks.map((hook, idx) => (
                <div key={idx} className="bg-[#121419] border border-amber-500/30 rounded-xl p-4 space-y-3 relative group">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      {idx === 0 ? '🏆 Winner #1' : '🥈 Runner-Up #2'} • {hook.formula}
                    </span>
                    <span className="text-xs font-mono font-black text-white bg-black/60 px-2 py-0.5 rounded">
                      Score: <strong className="text-amber-400">{hook.scores.total}/100</strong>
                    </span>
                  </div>

                  <p className="text-xs text-white font-medium leading-relaxed italic bg-black/30 p-2.5 rounded-lg border border-white/5">
                    "{hook.hookText}"
                  </p>

                  {/* Score Breakdown Bars */}
                  <div className="grid grid-cols-5 gap-1.5 text-[9px] font-mono text-center pt-1">
                    <div className="bg-white/5 p-1 rounded">
                      <div className="text-white/40">Spec</div>
                      <div className="font-bold text-white">{hook.scores.specificity}</div>
                    </div>
                    <div className="bg-white/5 p-1 rounded">
                      <div className="text-white/40">Addr</div>
                      <div className="font-bold text-white">{hook.scores.address}</div>
                    </div>
                    <div className="bg-white/5 p-1 rounded">
                      <div className="text-white/40">Stake</div>
                      <div className="font-bold text-amber-400">{hook.scores.stakes}</div>
                    </div>
                    <div className="bg-white/5 p-1 rounded">
                      <div className="text-white/40">Curio</div>
                      <div className="font-bold text-amber-400">{hook.scores.curiosity}</div>
                    </div>
                    <div className="bg-white/5 p-1 rounded">
                      <div className="text-white/40">Brev</div>
                      <div className="font-bold text-white">{hook.scores.brevity}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopy(hook.hookText, `hook_${idx}`)}
                    className="w-full flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-[11px] font-semibold py-1.5 rounded-lg transition-colors border border-white/5"
                  >
                    {copiedKey === `hook_${idx}` ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedKey === `hook_${idx}` ? 'Copied Hook' : 'Copy Hook Line'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Beat-by-Beat Production Script */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white/70">Beat-by-Beat Video Narrative (Hook ➔ Turn ➔ Body ➔ Payoff ➔ Close):</span>
              <button
                onClick={() => handleCopy(pkg.fullSpokenScript, 'full_script')}
                className="text-xs text-brownie-400 hover:text-brownie-300 font-semibold flex items-center gap-1"
              >
                {copiedKey === 'full_script' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'full_script' ? 'Copied Full Script' : 'Copy Full Dialogue'}</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {pkg.scriptBeats.map((beat, idx) => (
                <div key={idx} className="bg-[#121419] border border-white/5 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-brownie-400 font-mono flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-brownie-400" />
                      {beat.section} ({beat.timeEstimate})
                    </span>
                    <span className="text-[11px] font-mono text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                      {beat.visualDirection}
                    </span>
                  </div>
                  <p className="text-xs text-white/90 leading-relaxed pl-3 border-l-2 border-brownie-500/40">
                    {beat.spokenDialogue}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. TITLE & THUMBNAIL PAIRING (yt-package) */}
        <section className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Film className="h-5 w-5 text-brownie-400" />
              <h3 className="font-bold text-white text-base">2. Title & Thumbnail Pairing <span className="text-white/40 font-mono text-xs font-normal">(yt-package)</span></h3>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Scored Titles */}
            <div className="lg:col-span-7 space-y-2.5">
              <span className="text-xs font-semibold text-white/60">3 Scored Titles (Checked Against Mobile 40 & Desktop 60 Char Truncation):</span>
              {pkg.titles.map((t, idx) => (
                <div key={idx} className="bg-[#121419] border border-white/10 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{t.title}</span>
                    <button
                      onClick={() => handleCopy(t.title, `title_${idx}`)}
                      className="text-white/40 hover:text-white p-1 rounded"
                    >
                      {copiedKey === `title_${idx}` ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-mono">
                    <span className="bg-black/40 text-white/60 px-2 py-0.5 rounded">
                      {t.charCount} Chars
                    </span>
                    {t.mobileTruncated ? (
                      <span className="bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded">
                        ⚠️ Mobile Feed "..." cutoff
                      </span>
                    ) : (
                      <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded">
                        ✓ 100% Mobile Safe
                      </span>
                    )}
                    <span className="text-white/40">{t.pattern}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Thumbnail Concept Brief */}
            <div className="lg:col-span-5 bg-[#121419] border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Thumbnail Creative Brief</span>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                  Max 3 Words
                </span>
              </div>

              <div className="bg-gradient-to-br from-amber-600/20 to-black p-4 rounded-xl border border-amber-500/30 text-center space-y-1">
                <span className="text-[10px] uppercase font-mono text-amber-300/60 tracking-wider">Thumbnail Text Overlay</span>
                <h4 className="text-xl font-black text-white tracking-tight">{pkg.thumbnail.headline}</h4>
                <p className="text-[10px] text-white/50 italic mt-1">Strictly different words from the title to prevent cognitive redundancy.</p>
              </div>

              <div className="text-xs space-y-2 text-white/70">
                <p><strong>Framing:</strong> {pkg.thumbnail.visualFraming}</p>
                <p><strong>Lighting:</strong> {pkg.thumbnail.backgroundContrast}</p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. VERTICAL SHORT & SEAMLESS LOOP (yt-shorts) */}
        <section className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-purple-400" />
              <h3 className="font-bold text-white text-base">3. Vertical Short & Seamless Loop <span className="text-white/40 font-mono text-xs font-normal">(yt-shorts)</span></h3>
            </div>
            <button
              onClick={() => handleCopy(pkg.shortClip.shortScript, 'shorts_script')}
              className="text-xs text-purple-300 hover:text-purple-200 font-semibold flex items-center gap-1"
            >
              {copiedKey === 'shorts_script' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedKey === 'shorts_script' ? 'Copied Shorts Script' : 'Copy 9:16 Script'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#121419] p-4 rounded-xl border border-white/10 space-y-2">
              <span className="text-xs font-bold text-purple-300">45-Second Shorts Script:</span>
              <p className="text-xs text-white/80 leading-relaxed whitespace-pre-line font-mono bg-black/40 p-3 rounded-lg border border-white/5">
                {pkg.shortClip.shortScript}
              </p>
            </div>

            <div className="space-y-3">
              <div className="bg-purple-950/20 border border-purple-500/30 p-4 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-purple-300 text-xs font-bold">
                  <RefreshCw className="h-3.5 w-3.5" /> Seamless Infinite Loop Point
                </div>
                <p className="text-xs text-white/90 italic">"{pkg.shortClip.loopClosingLine}"</p>
                <p className="text-[11px] text-white/60 leading-relaxed">{pkg.shortClip.loopExplanation}</p>
              </div>

              <div className="bg-black/40 border border-white/5 p-3 rounded-xl text-xs text-white/60 space-y-1">
                <span className="font-bold text-white/80">9:16 Safe Zone Overlay Advisory:</span>
                <p className="text-[11px] leading-relaxed">{pkg.shortClip.safeZoneNote}</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. TIMESTAMPED CHAPTERS (yt-chapters) */}
        <section className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-emerald-400" />
              <h3 className="font-bold text-white text-base">4. Timestamped Chapters <span className="text-white/40 font-mono text-xs font-normal">(yt-chapters)</span></h3>
            </div>
            <button
              onClick={() => handleCopy(pkg.chaptersFormatted, 'chapters')}
              className="flex items-center gap-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold px-3 py-1 rounded-lg transition-colors"
            >
              {copiedKey === 'chapters' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedKey === 'chapters' ? 'Copied Chapters' : 'Copy for YouTube Description'}</span>
            </button>
          </div>

          <div className="bg-[#121419] rounded-xl p-4 border border-white/10 font-mono text-xs text-white/80 space-y-1.5">
            {pkg.chapters.map((c, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-emerald-400 font-bold w-12">{c.time}</span>
                <span>{c.title}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 5. SEARCH SEO & TAGS (yt-seo) */}
        <section className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Hash className="h-5 w-5 text-blue-400" />
              <h3 className="font-bold text-white text-base">5. Search SEO & Tags <span className="text-white/40 font-mono text-xs font-normal">(yt-seo)</span></h3>
            </div>
            <button
              onClick={() => handleCopy(pkg.seo.description, 'seo_desc')}
              className="text-xs text-blue-300 hover:text-blue-200 font-semibold flex items-center gap-1"
            >
              {copiedKey === 'seo_desc' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedKey === 'seo_desc' ? 'Copied Description' : 'Copy Description'}</span>
            </button>
          </div>

          <div className="space-y-3">
            <div className="bg-[#121419] p-4 rounded-xl border border-white/10 text-xs text-white/80 whitespace-pre-line leading-relaxed font-sans">
              {pkg.seo.description}
            </div>

            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="text-white/50 font-medium">Hashtags:</span>
              {pkg.seo.hashtags.map((h, i) => (
                <span key={i} className="bg-blue-500/10 text-blue-300 border border-blue-500/20 px-2 py-0.5 rounded font-mono text-[11px]">
                  {h}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="text-white/50 font-medium">Tags:</span>
              <span className="text-white/70 font-mono text-[11px] bg-black/40 px-3 py-1 rounded-lg border border-white/5">
                {pkg.seo.tags.join(', ')}
              </span>
            </div>
          </div>
        </section>

        {/* 6. EDIT DECISION LIST & PACING (yt-edit) */}
        <section className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Scissors className="h-5 w-5 text-rose-400" />
              <h3 className="font-bold text-white text-base">6. Edit Decision List & Pacing <span className="text-white/40 font-mono text-xs font-normal">(yt-edit)</span></h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-[#121419] p-4 rounded-xl border border-white/10 space-y-1">
              <span className="text-white/50 font-semibold">Dead Air Directive:</span>
              <p className="text-rose-300 font-bold">{pkg.edl.deadAirRule}</p>
            </div>
            <div className="bg-[#121419] p-4 rounded-xl border border-white/10 space-y-1">
              <span className="text-white/50 font-semibold">B-Roll Swap Pace:</span>
              <p className="text-amber-300 font-bold">{pkg.edl.bRollSwapFrequency}</p>
            </div>
            <div className="bg-[#121419] p-4 rounded-xl border border-white/10 space-y-1">
              <span className="text-white/50 font-semibold">Estimated Total Cuts:</span>
              <p className="text-emerald-300 font-bold">{pkg.edl.cutsCountEstimate} Jump-Cuts</p>
            </div>
          </div>
        </section>

        {/* 7. RETENTION SAFEGUARDS (yt-retention) */}
        <section className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-400" />
              <h3 className="font-bold text-white text-base">7. Retention Safeguards <span className="text-white/40 font-mono text-xs font-normal">(yt-retention)</span></h3>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl text-emerald-300 font-medium">
              {pkg.retention.firstFifteenSecondsVerdict}
            </div>

            <div className="bg-[#121419] p-4 rounded-xl border border-white/10 space-y-2">
              <span className="font-bold text-white">Pattern Interrupt Timers (Preventing Viewer Drop-Off):</span>
              <ul className="space-y-1 text-white/70 list-disc list-inside">
                {pkg.retention.patternInterrupts.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 8. COMMENT TRIAGE & PINNED HOOK (yt-comment) */}
        <section className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-amber-400" />
              <h3 className="font-bold text-white text-base">8. Comment Triage & Pinned Hook <span className="text-white/40 font-mono text-xs font-normal">(yt-comment)</span></h3>
            </div>
            <button
              onClick={() => handleCopy(pkg.comments.pinnedComment, 'pinned_comment')}
              className="text-xs text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1"
            >
              {copiedKey === 'pinned_comment' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedKey === 'pinned_comment' ? 'Copied' : 'Copy Pinned Comment'}</span>
            </button>
          </div>

          <div className="space-y-3">
            <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl text-xs text-amber-200 font-medium">
              <strong>Pinned Comment Prompt:</strong> {pkg.comments.pinnedComment}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {pkg.comments.cannedResponses.map((cr, i) => (
                <div key={i} className="bg-[#121419] p-3 rounded-xl border border-white/10 space-y-1">
                  <span className="font-bold text-white/50 text-[11px] uppercase tracking-wider">{cr.type}</span>
                  <p className="text-white/80 italic">"{cr.draftResponse}"</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 9. VIRALITY FORMULA & OUTLIER MULTIPLIER (yt-viral) */}
        <section className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-yellow-400" />
              <h3 className="font-bold text-white text-base">9. Virality Formula & Outlier Multiplier <span className="text-white/40 font-mono text-xs font-normal">(yt-viral)</span></h3>
            </div>
          </div>

          <div className="bg-[#121419] p-4 rounded-xl border border-white/10 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white">{pkg.virality.formulaName}</span>
              <span className="text-amber-400 font-mono font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                {pkg.virality.medianBeatFactor}
              </span>
            </div>
            <p className="text-white/70 leading-relaxed">{pkg.virality.outlierHypothesis}</p>
          </div>
        </section>

        {/* 10. CONTENT CASCADE & SCHEDULE (yt-plan) */}
        <section className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-teal-400" />
              <h3 className="font-bold text-white text-base">10. Content Cascade & Schedule <span className="text-white/40 font-mono text-xs font-normal">(yt-plan)</span></h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            {pkg.schedule.map((s, i) => (
              <div key={i} className="bg-[#121419] p-3 rounded-xl border border-white/10 space-y-1">
                <span className="font-mono text-teal-400 font-bold text-[11px]">{s.day}</span>
                <h5 className="font-bold text-white">{s.asset}</h5>
                <p className="text-[11px] text-white/50">{s.objective}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 11. PRE-FLIGHT CHANNEL AUDIT (yt-audit) */}
        <section className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <h3 className="font-bold text-white text-base">11. Pre-Flight Channel Audit <span className="text-white/40 font-mono text-xs font-normal">(yt-audit)</span></h3>
            </div>
          </div>

          <div className="space-y-2">
            {pkg.auditChecklist.map((check, i) => (
              <div key={i} className="bg-[#121419] p-3 rounded-xl border border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-white">{check.item}: </span>
                    <span className="text-white/70">{check.details}</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded font-bold">
                  {check.status}
                </span>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};
