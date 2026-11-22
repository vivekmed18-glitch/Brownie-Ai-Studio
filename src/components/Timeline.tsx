import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Word } from '../types/studio';
import { Scissors, Play, Pause, Music, Layers, Clock, Sparkles, Flame, Zap, Check } from 'lucide-react';
import { detectViralHookClips, SuggestedHookClip } from '../services/hookDetector';
import { detectSilentPauses, removeSilentPauses, SilentPause } from '../services/silenceRemover';

interface TimelineProps {
  words: Word[];
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  onTimeSeek: (time: number) => void;
  onTogglePlay: () => void;
  onTrimVideo?: (startTime: number, endTime: number) => void;
  onUpdateWordTiming?: (id: string, start: number, end: number) => void;
  onWordsChange?: (words: Word[]) => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  words,
  currentTime,
  duration = 10,
  isPlaying,
  onTimeSeek,
  onTogglePlay,
  onTrimVideo,
  onUpdateWordTiming,
  onWordsChange
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Trim handle bounds (seconds)
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(duration || 10);
  const [isPreviewingCut, setIsPreviewingCut] = useState<boolean>(false);
  const [aiHookClips, setAiHookClips] = useState<SuggestedHookClip[]>([]);
  const [showAiModal, setShowAiModal] = useState<boolean>(false);
  const [showSilenceModal, setShowSilenceModal] = useState<boolean>(false);
  const [silenceSuccessMsg, setSilenceSuccessMsg] = useState<string | null>(null);

  const effectiveDuration = Math.max(duration || 10, words.length > 0 ? words[words.length - 1].end + 1 : 10);

  // Monitor preview cut playback and automatically pause at trimEnd
  useEffect(() => {
    if (isPreviewingCut && isPlaying && currentTime >= trimEnd) {
      onTogglePlay();
      setIsPreviewingCut(false);
    }
  }, [currentTime, isPlaying, isPreviewingCut, trimEnd, onTogglePlay]);

  const handlePreviewCutClip = () => {
    onTimeSeek(trimStart);
    setIsPreviewingCut(true);
    if (!isPlaying) {
      onTogglePlay();
    }
  };

  // Detect silent dead-air gaps between words (>0.6s)
  const silentPauses = useMemo(() => detectSilentPauses(words, 0.6), [words]);
  const totalSilenceTime = useMemo(
    () => silentPauses.reduce((acc, p) => acc + Math.max(0, p.duration - 0.12), 0),
    [silentPauses]
  );

  // 1-Click Remove All Dead Air Hesitations
  const handleRemoveDeadAir = () => {
    if (!onWordsChange || words.length === 0) return;
    const result = removeSilentPauses(words, undefined, 0.12);
    onWordsChange(result.newWords);
    setSilenceSuccessMsg(`Cut ${result.pausesRemovedCount} dead pauses (-${result.totalTimeSaved}s total)!`);
    setTimeout(() => {
      setSilenceSuccessMsg(null);
      setShowSilenceModal(false);
    }, 1800);
  };

  // Run local AI Hook Detection
  const handleAutoFindHooks = () => {
    const hooks = detectViralHookClips(words, effectiveDuration);
    setAiHookClips(hooks);
    setShowAiModal(true);
  };


  // Tile caption words across full video duration if words end early
  const displayWords = React.useMemo(() => {
    if (words.length === 0) return [];
    const lastWordEnd = words[words.length - 1].end;
    if (lastWordEnd >= effectiveDuration * 0.85 || effectiveDuration <= 10) {
      return words;
    }

    const tiled: Word[] = [];
    const span = Math.max(1, lastWordEnd + 0.5);
    let offset = 0;
    let counter = 0;
    while (offset < effectiveDuration && counter < 500) {
      for (const w of words) {
        const start = w.start + offset;
        const end = w.end + offset;
        if (start < effectiveDuration) {
          tiled.push({
            ...w,
            id: `${w.id}_tile_${counter++}`,
            start: parseFloat(start.toFixed(2)),
            end: parseFloat(Math.min(effectiveDuration, end).toFixed(2))
          });
        }
      }
      offset += span;
    }
    return tiled;
  }, [words, effectiveDuration]);

  // Recommended Shorts / Reels Clipping Intervals
  const CLIP_PRESETS = [
    { label: '⚡ Viral Hook (0-5s)', start: 0, end: 5 },
    { label: '🔥 Shorts Clip (0-15s)', start: 0, end: 15 },
    { label: '🎬 Reel Highlights (0-30s)', start: 0, end: Math.min(30, effectiveDuration) },
    { label: '✨ Full Video', start: 0, end: effectiveDuration }
  ];

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    const seekTime = parseFloat((pct * effectiveDuration).toFixed(2));
    onTimeSeek(seekTime);
  };

  const handleApplyPresetTrim = (start: number, end: number) => {
    setTrimStart(start);
    setTrimEnd(end);
    onTimeSeek(start);
  };

  // Helper to format timestamps: 0:05 / 1:30
  const formatTime = (sec: number) => {
    if (isNaN(sec) || sec < 0) return '0:00';
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="glass-panel p-4 rounded-2xl space-y-3 w-full border border-white/10 shadow-2xl">
      {/* Timeline Header Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between border-b border-white/5 pb-3 gap-3">
        <div className="flex items-center gap-2 flex-shrink-0">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <Layers className="h-4 w-4 text-brownie-400" /> Multi-Track Timeline & Video Clipper
          </h3>
          <span className="text-[10px] text-brownie-400 font-mono bg-brownie-500/10 border border-brownie-500/20 px-2 py-0.5 rounded-full font-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatTime(effectiveDuration)} Total
          </span>
        </div>

        {/* Quick Action Toolbar Buttons */}
        <div className="flex items-center gap-2 text-xs flex-wrap">
          <button
            onClick={onTogglePlay}
            className="flex items-center gap-1.5 bg-brownie-500 hover:bg-brownie-400 text-black font-bold px-3.5 py-1 rounded-lg transition-all shadow-md shadow-brownie-500/10 flex-shrink-0"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5 fill-black" /> : <Play className="h-3.5 w-3.5 fill-black ml-0.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            onClick={handleAutoFindHooks}
            className="flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 font-bold px-3 py-1 rounded-lg transition-all shadow-sm flex-shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" /> Auto-Find Viral Hooks
          </button>

          <button
            onClick={() => setShowSilenceModal(true)}
            className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 font-semibold px-3 py-1 rounded-lg transition-all shadow-sm flex-shrink-0"
            title="Detect and remove awkward silent pauses and hesitations"
          >
            <Scissors className="h-3.5 w-3.5 text-amber-400" />
            <span>Cut Dead Air {totalSilenceTime > 0 ? `(-${totalSilenceTime.toFixed(1)}s)` : ''}</span>
          </button>

          <span className="hidden sm:inline w-[1px] h-4 bg-white/10 mx-0.5" />

          {/* Quick Clip Presets */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 flex-wrap">
            <span className="text-white/40 text-[11px] font-mono hidden md:inline mr-1">Rec Clips:</span>
            {CLIP_PRESETS.map((preset) => (
              <button
                key={preset.label}
                onClick={() => handleApplyPresetTrim(preset.start, preset.end)}
                className="bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recommended Timing Info Banner */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 flex flex-wrap items-center justify-between text-xs text-amber-300 gap-2">
        <div className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-amber-400 flex-shrink-0" />
          <span>
            <strong>Recommended Short-Form Clip Lengths:</strong> <strong>5s-12s</strong> (Hooks), <strong>15s-30s</strong> (Shorts & Reels), <strong>60s Max</strong>.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-white/60 font-mono text-[11px]">Active Cut Range:</span>
          <span className="bg-black/60 px-2 py-0.5 rounded text-brownie-400 font-mono font-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatTime(trimStart)} → {formatTime(trimEnd)} ({(trimEnd - trimStart).toFixed(1)}s clip)
          </span>
        </div>
      </div>

      {/* Main Multi-Track Visual Timeline Box */}
      <div className="relative bg-[#060608] rounded-xl border border-white/10 p-3 select-none space-y-2 overflow-hidden">
        {/* Time Ruler Ticks Top Bar */}
        <div className="relative h-5 border-b border-white/10 text-[9px] font-mono text-white/40 flex justify-between px-1">
          <span>00:00</span>
          <span>{formatTime(effectiveDuration * 0.25)}</span>
          <span>{formatTime(effectiveDuration * 0.5)}</span>
          <span>{formatTime(effectiveDuration * 0.75)}</span>
          <span>{formatTime(effectiveDuration)}</span>
        </div>

        {/* Interactive Playhead & Waveform Container */}
        <div
          ref={containerRef}
          onClick={handleTimelineClick}
          className="relative h-28 cursor-pointer group bg-gradient-to-b from-zinc-950 to-black rounded-lg border border-white/5 overflow-hidden"
        >
          {/* Audio Waveform Graphic Lines */}
          <div className="absolute inset-0 flex items-center justify-between px-2 opacity-20 pointer-events-none">
            {Array.from({ length: 60 }).map((_, i) => {
              const hPct = Math.floor(20 + Math.sin(i * 0.5) * 60 + Math.cos(i * 0.8) * 20);
              return (
                <div
                  key={i}
                  className="w-1 bg-brownie-400 rounded-full"
                  style={{ height: `${Math.max(15, Math.min(90, hPct))}%` }}
                />
              );
            })}
          </div>

          {/* Track 1: Subtitle / Word Caption Chips Track */}
          <div className="absolute top-2 inset-x-0 h-10 px-2 flex items-center pointer-events-none">
            {/* Silent Dead-Air Gaps Markers */}
            {silentPauses.map((pause) => {
              const leftPct = (pause.start / effectiveDuration) * 100;
              const widthPct = Math.max(1.2, ((pause.end - pause.start) / effectiveDuration) * 100);
              return (
                <div
                  key={pause.id}
                  className="absolute h-7 rounded bg-rose-500/20 border border-dashed border-rose-500/40 flex items-center justify-center text-[9px] font-mono text-rose-300 z-0 pointer-events-none"
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  title={`Dead-air gap: ${pause.duration}s between "${pause.prevWord}" and "${pause.nextWord}"`}
                >
                  <span className="scale-75 text-[8px] whitespace-nowrap opacity-80">✂️ {pause.duration}s</span>
                </div>
              );
            })}

            {displayWords.map((w) => {
              const leftPct = (w.start / effectiveDuration) * 100;
              const widthPct = Math.max(3, ((w.end - w.start) / effectiveDuration) * 100);
              const isActive = currentTime >= w.start && currentTime <= w.end;

              return (
                <div
                  key={w.id}
                  className={`absolute h-7 px-2 rounded-lg flex items-center justify-center text-[11px] font-bold border transition-all truncate shadow-sm ${
                    isActive
                      ? 'bg-brownie-500 text-black border-amber-300 shadow-md shadow-brownie-500/30 font-extrabold z-10 scale-[1.03]'
                      : 'bg-zinc-800/90 text-white/90 border-white/10 hover:border-white/20'
                  }`}
                  style={{ left: `${leftPct}%`, width: `${widthPct}%`, minWidth: '42px' }}
                  title={`${w.word} (${w.start}s - ${w.end}s)`}
                >
                  <span className="truncate">{w.word}</span>
                </div>
              );
            })}
          </div>

          {/* Track 2: Video Audio Track Bar */}
          <div className="absolute bottom-3 inset-x-2 h-7 bg-purple-950/40 border border-purple-500/30 rounded-lg flex items-center px-3 gap-2 pointer-events-none">
            <Music className="h-3.5 w-3.5 text-purple-400 flex-shrink-0" />
            <span className="text-[10px] font-mono text-purple-300 truncate">Video Audio Stream & Voice Track</span>
          </div>

          {/* Trim Box Highlight Overlay */}
          <div
            className="absolute top-0 bottom-0 bg-brownie-500/15 border-x-2 border-brownie-500 pointer-events-none"
            style={{
              left: `${(trimStart / effectiveDuration) * 100}%`,
              width: `${Math.max(0, ((trimEnd - trimStart) / effectiveDuration) * 100)}%`
            }}
          />

          {/* Red Playhead Scrub Line */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.9)] z-30 pointer-events-none transition-all duration-75"
            style={{ left: `${Math.max(0, Math.min(100, (currentTime / effectiveDuration) * 100))}%` }}
          >
            <div className="h-3 w-3 -ml-1.25 -mt-0.5 bg-red-500 rounded-full border-2 border-white shadow-md" />
          </div>
        </div>
      </div>

      {/* Manual Start / End Timestamp Input Cut Controls */}
      <div className="flex flex-wrap items-center justify-between pt-1 gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Scissors className="h-4 w-4 text-brownie-400" />
          <span className="font-bold text-white">Manual Cut Range:</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-white/50 text-[11px] font-mono">Start (s):</span>
            <input
              type="number"
              min="0"
              max={trimEnd - 0.5}
              step="0.1"
              value={trimStart}
              onChange={(e) => {
                const val = Math.max(0, parseFloat(e.target.value) || 0);
                setTrimStart(val);
              }}
              className="w-16 bg-black/60 border border-white/10 rounded px-2 py-1 text-xs text-white font-mono font-bold outline-none focus:border-brownie-500"
            />
          </div>

          <span className="text-white/40 font-mono">to</span>

          <div className="flex items-center gap-1.5">
            <span className="text-white/50 text-[11px] font-mono">End (s):</span>
            <input
              type="number"
              min={trimStart + 0.5}
              max={effectiveDuration}
              step="0.1"
              value={trimEnd}
              onChange={(e) => {
                const val = Math.min(effectiveDuration, parseFloat(e.target.value) || effectiveDuration);
                setTrimEnd(val);
              }}
              className="w-16 bg-black/60 border border-white/10 rounded px-2 py-1 text-xs text-white font-mono font-bold outline-none focus:border-brownie-500"
            />
          </div>

          <button
            onClick={handlePreviewCutClip}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-lg transition-all border ${
              isPreviewingCut && isPlaying
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold shadow-sm'
                : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
            }`}
            title="Play exclusively within the active cut bounds (trimStart to trimEnd)"
          >
            <Play className={`h-3 w-3 ${isPreviewingCut && isPlaying ? 'fill-amber-300' : 'fill-white/80'}`} />
            <span>{isPreviewingCut && isPlaying ? 'Playing Cut...' : 'Preview Cut'}</span>
          </button>

          <button
            onClick={() => {
              if (onTrimVideo) onTrimVideo(trimStart, trimEnd);
              onTimeSeek(trimStart);
            }}
            className="flex items-center gap-1.5 bg-brownie-500 hover:bg-brownie-400 text-black font-bold text-xs px-3.5 py-1 rounded-lg transition-all shadow-md shadow-brownie-500/20"
          >
            <Scissors className="h-3.5 w-3.5" /> Cut & Apply Trim
          </button>
        </div>
      </div>

      {/* Local AI Viral Hook Clips Picker Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0c0c10] border border-amber-500/30 rounded-2xl p-6 max-w-xl w-full space-y-4 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-amber-400" />
                <h3 className="font-bold text-white text-base">AI Auto-Detected Viral Hooks</h3>
              </div>
              <button
                onClick={() => setShowAiModal(false)}
                className="text-white/40 hover:text-white text-sm font-mono px-2 py-1 rounded hover:bg-white/10"
              >
                ✕ Close
              </button>
            </div>

            {words.length === 0 ? (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
                <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
                <div>
                  <p className="font-semibold text-amber-300">
                    Showing narrative chapter hooks across {formatTime(effectiveDuration)}
                  </p>
                  <p className="text-[11px] text-white/60 mt-0.5">
                    Click any segment below to load cut bounds, or generate captions via Whisper AI for word-by-word viral speech scoring.
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-white/60">
                Found {aiHookClips.length} high-engagement viral segments across {formatTime(effectiveDuration)}. Click any segment to load cut bounds:
              </p>
            )}

            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {aiHookClips.map((clip) => (
                <div
                  key={clip.id}
                  onClick={() => {
                    handleApplyPresetTrim(clip.start, clip.end);
                    setShowAiModal(false);
                  }}
                  className="bg-white/5 hover:bg-amber-500/10 border border-white/10 hover:border-amber-500/40 rounded-xl p-3 cursor-pointer transition-all space-y-1 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs group-hover:text-amber-300">{clip.title}</span>
                    <span className="text-[11px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      Score {clip.score}/100
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-white/50">
                    <span>Range: {formatTime(clip.start)} - {formatTime(clip.end)} ({clip.duration}s clip)</span>
                    <span className="text-white/40">{clip.reason}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowAiModal(false)}
                className="bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-4 py-2 rounded-xl transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Silence & Dead-Air Remover Modal */}
      {showSilenceModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0c0c10] border border-rose-500/30 rounded-2xl p-6 max-w-xl w-full space-y-4 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Scissors className="h-5 w-5 text-rose-400" />
                <h3 className="font-bold text-white text-base">Silence & Dead-Air Auto-Remover</h3>
              </div>
              <button
                onClick={() => setShowSilenceModal(false)}
                className="text-white/40 hover:text-white text-sm font-mono px-2 py-1 rounded hover:bg-white/10"
              >
                ✕ Close
              </button>
            </div>

            {silenceSuccessMsg ? (
              <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 font-semibold animate-in fade-in">
                <Check className="h-4 w-4 text-emerald-400" />
                <span>{silenceSuccessMsg}</span>
              </div>
            ) : silentPauses.length === 0 ? (
              <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-200">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <div>
                  <p className="font-semibold text-emerald-300">No awkward pauses found!</p>
                  <p className="text-[11px] text-white/60 mt-0.5">
                    Your speech cadence is already tight and rapid-fire (no gaps &gt; 0.6s).
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-200">
                  <div>
                    <p className="font-bold text-rose-300">
                      ⚡ Detected {silentPauses.length} silent hesitations ({totalSilenceTime.toFixed(1)}s dead air)
                    </p>
                    <p className="text-[11px] text-white/60 mt-0.5">
                      Pauses &gt; 0.6s cause viewers to swipe away. Tighten them to 0.12s for dynamic TikTok/Reels pacing.
                    </p>
                  </div>
                  <button
                    onClick={handleRemoveDeadAir}
                    className="flex items-center gap-1.5 bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg transition-all shadow-md shadow-rose-500/20 shrink-0 ml-2"
                  >
                    <Scissors className="h-3.5 w-3.5" /> Remove All (-{totalSilenceTime.toFixed(1)}s)
                  </button>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {silentPauses.map((p, idx) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        onTimeSeek(p.start);
                        setShowSilenceModal(false);
                      }}
                      className="bg-white/5 hover:bg-rose-500/10 border border-white/10 hover:border-rose-500/30 rounded-xl p-2.5 cursor-pointer transition-all flex items-center justify-between text-xs group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-white/40">#{idx + 1}</span>
                        <div>
                          <span className="text-white/80 font-medium">"{p.prevWord}"</span>
                          <span className="text-rose-400 mx-1.5 font-mono font-bold">... [ {p.duration}s silence ] ...</span>
                          <span className="text-white/80 font-medium">"{p.nextWord}"</span>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-white/50 bg-black/40 px-2 py-0.5 rounded border border-white/5">
                        {formatTime(p.start)} - {formatTime(p.end)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 flex justify-between items-center border-t border-white/10">
              <span className="text-[11px] text-white/40">
                Tip: You can also toggle <strong>[ ⚡ Jump-Cut: ON ]</strong> in the player to skip pauses live!
              </span>
              <button
                onClick={() => setShowSilenceModal(false)}
                className="bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-4 py-2 rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
