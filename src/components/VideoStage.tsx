import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Word, CaptionStyle } from '../types/studio';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Smartphone, 
  Square, 
  Monitor, 
  Eraser, 
  Sparkles, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  Zap, 
  MoveVertical 
} from 'lucide-react';
import { aiTranscriber } from '../services/aiTranscriber';
import { soundFX } from '../services/soundFxService';
import { detectSilentPauses, getJumpCutTarget } from '../services/silenceRemover';
import { calculateSnappedPositionY, SNAP_PRESETS, getPositionPresetLabel } from '../services/captionPositioning';

interface VideoStageProps {
  videoUrl: string | null;
  setVideoUrl: (url: string) => void;
  words: Word[];
  currentStyle: CaptionStyle;
  currentTime: number;
  isPlaying: boolean;
  onTimeUpdate: (time: number) => void;
  onTogglePlay: () => void;
  aspectRatio: '9:16' | '1:1' | '16:9';
  setAspectRatio: (ratio: '9:16' | '1:1' | '16:9') => void;
  onExtractVideoTextTracks?: (words: Word[]) => void;
  onVideoDurationChange?: (duration: number) => void;
  onRegisterStageRefs?: (refs: { video: HTMLVideoElement | null; canvas: HTMLCanvasElement | null }) => void;
  onUpdateStylePositionY?: (positionY: number) => void;
  autoTranscribeTrigger?: number;
  isExporting?: boolean;
}

export const VideoStage: React.FC<VideoStageProps> = ({
  videoUrl,
  setVideoUrl,
  words,
  currentStyle,
  currentTime,
  isPlaying,
  onTimeUpdate,
  onTogglePlay,
  aspectRatio,
  setAspectRatio,
  onExtractVideoTextTracks,
  onVideoDurationChange,
  onRegisterStageRefs,
  onUpdateStylePositionY,
  autoTranscribeTrigger,
  isExporting
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);

  // Register stage element refs for composite burned-in export
  useEffect(() => {
    if (onRegisterStageRefs) {
      onRegisterStageRefs({
        video: videoRef.current,
        canvas: canvasRef.current
      });
    }
  }, [onRegisterStageRefs, videoUrl]);

  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [hideBurnedInCaptions, setHideBurnedInCaptions] = useState<boolean>(false);
  const [showCaptionsOverlay, setShowCaptionsOverlay] = useState<boolean>(true);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [transcribeStatus, setTranscribeStatus] = useState<string | null>(null);
  const [transcribeError, setTranscribeError] = useState<string | null>(null);

  // Caption drag-and-drop state & guidelines
  const [isDraggingCaption, setIsDraggingCaption] = useState<boolean>(false);
  const [activeSnapTarget, setActiveSnapTarget] = useState<number | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const hasDraggedRef = useRef<boolean>(false);

  // Smart Blurred Ambient Video Ref & Playback SFX State
  const blurredVideoRef = useRef<HTMLVideoElement>(null);
  const lastPlayedWordIdRef = useRef<string | null>(null);
  const lastPlayedChunkStartRef = useRef<number | null>(null);
  const [useSmartBlur, setUseSmartBlur] = useState<boolean>(true);
  const [enableSoundFx, setEnableSoundFx] = useState<boolean>(true);
  const [enableJumpCut, setEnableJumpCut] = useState<boolean>(false);

  // Compute silent pauses between words (>0.6s) for jump-cut skipping
  const silentPauses = useMemo(() => detectSilentPauses(words, 0.6), [words]);

  // Auto-detect and extract embedded subtitle tracks from video file
  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.duration && !isNaN(video.duration) && video.duration > 0 && onVideoDurationChange) {
      onVideoDurationChange(video.duration);
    }

    // Auto-detect aspect ratio from video dimensions (e.g. 1920x1080 -> 16:9 widescreen)
    if (video.videoWidth && video.videoHeight) {
      const ratio = video.videoWidth / video.videoHeight;
      if (ratio > 1.3 && aspectRatio === '9:16') {
        setAspectRatio('16:9');
      } else if (ratio < 0.8 && aspectRatio === '16:9') {
        setAspectRatio('9:16');
      }
    }

    if (!onExtractVideoTextTracks) return;

    if (video.textTracks && video.textTracks.length > 0) {
      const track = video.textTracks[0];
      track.mode = 'hidden';
      const extractedWords: Word[] = [];

      const processCues = () => {
        if (track.cues && track.cues.length > 0) {
          Array.from(track.cues).forEach((cue: any) => {
            const cleanText = cue.text.replace(/<[^>]+>/g, '').replace(/\\N/gi, ' ').trim();
            const rawWords = cleanText.split(/\s+/).filter(Boolean);
            const start = cue.startTime;
            const end = cue.endTime;
            const dur = Math.max(0.15, (end - start) / rawWords.length);
            rawWords.forEach((w: string, idx: number) => {
              extractedWords.push({
                id: `w_track_${Date.now()}_${extractedWords.length}`,
                word: w,
                start: parseFloat((start + idx * dur).toFixed(2)),
                end: parseFloat((start + (idx + 1) * dur).toFixed(2))
              });
            });
          });
          if (extractedWords.length > 0) {
            onExtractVideoTextTracks(extractedWords);
          }
        }
      };

      if (track.cues && track.cues.length > 0) {
        processCues();
      } else {
        track.oncuechange = processCues;
      }
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    onTimeUpdate(video.currentTime);
    if (video.duration && !isNaN(video.duration) && video.duration > 0 && onVideoDurationChange) {
      onVideoDurationChange(video.duration);
    }
  };

  // Helper to format timestamps as 0:00 / 1:30
  const formatTimestamp = (sec: number) => {
    if (isNaN(sec) || sec < 0) return '0:00';
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // In-Browser Whisper Neural AI Auto-Caption Transcriber Engine
  const handleStartBrowserSpeechRecognition = async () => {
    if (!videoUrl || !onExtractVideoTextTracks) return;
    setIsTranscribing(true);
    setTranscribeError(null);
    setTranscribeStatus('⚡ Initializing Whisper Neural AI...');

    try {
      const extractedWords = await aiTranscriber.transcribeVideo(videoUrl, (prog) => {
        setTranscribeStatus(typeof prog === 'string' ? prog : prog.message);
      });

      if (extractedWords && extractedWords.length > 0) {
        onExtractVideoTextTracks(extractedWords);
      }
    } catch (err: any) {
      console.warn('Whisper WebGPU in-browser transcription note:', err);
      const friendlyMsg = err?.message || 'In-browser AI transcription required a supported WebGPU device or audio track.';
      setTranscribeError(friendlyMsg);
    } finally {
      setIsTranscribing(false);
      setTranscribeStatus(null);
    }
  };

  // Automatically initiate AI speech recognition when a new video is uploaded with no captions
  useEffect(() => {
    if (autoTranscribeTrigger && autoTranscribeTrigger > 0 && videoUrl && words.length === 0 && !isTranscribing) {
      handleStartBrowserSpeechRecognition();
    }
  }, [autoTranscribeTrigger]);

  // Synchronize ambient blurred video duplicate with primary video playback
  useEffect(() => {
    const video = videoRef.current;
    const blurred = blurredVideoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.play().catch(() => {});
      if (blurred) {
        blurred.currentTime = video.currentTime;
        blurred.play().catch(() => {});
      }
    } else {
      video.pause();
      if (blurred) {
        blurred.pause();
        blurred.currentTime = video.currentTime;
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      if (Math.abs(video.currentTime - currentTime) > 0.3) {
        video.currentTime = currentTime;
      }
    }
    const blurred = blurredVideoRef.current;
    if (blurred && video) {
      if (Math.abs(blurred.currentTime - video.currentTime) > 0.3) {
        blurred.currentTime = video.currentTime;
      }
    }
  }, [currentTime]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Break words into natural short phrases (1-3 words max for modern short-form virality)
  const wordChunks = useMemo(() => {
    const chunks: { words: Word[]; start: number; end: number }[] = [];
    if (!words || words.length === 0) return chunks;

    let currentChunkWords: Word[] = [];
    let chunkStartTime = 0;

    words.forEach((w, index) => {
      if (currentChunkWords.length === 0) {
        chunkStartTime = w.start;
      }
      currentChunkWords.push(w);

      const isPunctuationEnd = /[.?!,]$/.test(w.word.trim());
      const nextWord = words[index + 1];
      const hasPause = nextWord ? nextWord.start - w.end > 0.45 : true;

      // Group into 2 to 3 punchy words per phrase for TikTok / Reels pacing
      if (currentChunkWords.length >= 3 || isPunctuationEnd || hasPause || index === words.length - 1) {
        const chunkEndTime = w.end;
        chunks.push({
          words: [...currentChunkWords],
          start: chunkStartTime,
          end: chunkEndTime
        });
        currentChunkWords = [];
      }
    });

    return chunks;
  }, [words]);

  // Dimensions based on aspect ratio for crisp high-DPI canvas
  const canvasDimensions = useMemo(() => {
    switch (aspectRatio) {
      case '9:16':
        return { width: 720, height: 1280 };
      case '1:1':
        return { width: 1080, height: 1080 };
      case '16:9':
        return { width: 1920, height: 1080 };
      default:
        return { width: 720, height: 1280 };
    }
  }, [aspectRatio]);

  // Real-time Canvas Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!showCaptionsOverlay) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      // If masking old hardcoded subtitles, paint a sleek bottom gradient banner
      if (hideBurnedInCaptions) {
        const maskH = canvas.height * 0.28;
        const maskY = canvas.height - maskH;
        const grad = ctx.createLinearGradient(0, maskY, 0, canvas.height);
        grad.addColorStop(0, 'rgba(11, 12, 15, 0.0)');
        grad.addColorStop(0.35, 'rgba(11, 12, 15, 0.85)');
        grad.addColorStop(1, 'rgba(11, 12, 15, 0.99)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, maskY, canvas.width, maskH);
      }

      // Read real-time video playback time for sub-frame synchronization
      const playheadTime = videoRef.current ? videoRef.current.currentTime : currentTime;

      // Live Jump-Cut Engine: automatically skip dead air gaps (>0.6s) during playback
      if (enableJumpCut && isPlaying && videoRef.current && !videoRef.current.paused) {
        const jumpTarget = getJumpCutTarget(videoRef.current.currentTime, silentPauses);
        if (jumpTarget !== null && Math.abs(videoRef.current.currentTime - jumpTarget) > 0.08) {
          videoRef.current.currentTime = jumpTarget;
          if (enableSoundFx) soundFX.playWhoosh();
        }
      }

      // Find active phrase chunk
      let activeChunk = wordChunks.find(chunk => {
        return playheadTime >= chunk.start - 0.05 && playheadTime <= chunk.end + 0.35;
      });

      // Fallback for paused preview
      if (!activeChunk && wordChunks.length > 0) {
        if (!isPlaying) {
          const past = wordChunks.filter(c => c.start <= playheadTime);
          activeChunk = past[past.length - 1] || wordChunks[0];
        }
      }

      // If no words exist yet in this video, don't overlay fake captions
      if (!activeChunk && words.length === 0) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      if (activeChunk && activeChunk.words.length > 0) {
        // Trigger procedural Web Audio SFX on phrase and word transitions
        if (isPlaying && enableSoundFx) {
          if (activeChunk.start !== lastPlayedChunkStartRef.current) {
            lastPlayedChunkStartRef.current = activeChunk.start;
            soundFX.playWhoosh();
          }

          const activeWord = activeChunk.words.find(w => playheadTime >= w.start - 0.04 && playheadTime <= w.end + 0.06);
          if (activeWord && activeWord.id !== lastPlayedWordIdRef.current) {
            lastPlayedWordIdRef.current = activeWord.id;
            const clean = activeWord.word.toLowerCase().replace(/[^a-z]/g, '');
            if (['money', 'cash', 'dollar', 'dollars', 'rich', 'profit', 'sales', 'win', 'gold', 'million', 'billion'].includes(clean)) {
              soundFX.playDing();
            } else if (activeWord.word.includes('!') || ['boom', 'crazy', 'insane', 'bomb'].includes(clean)) {
              soundFX.playBoom();
            } else {
              soundFX.playPop(1.0);
            }
          }
        }

        const fontScale = currentStyle.fontSize || 38;
        const rawFont = (currentStyle.fontFamily || 'Impact').split(',')[0].trim().replace(/['"]/g, '') || 'Impact';
        const fontName = `"${rawFont}"`;
        const posY = (canvas.height * (currentStyle.positionY || 70)) / 100;

        ctx.font = `900 ${fontScale}px ${fontName}, Impact, system-ui, sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';

        const spaceWidth = ctx.measureText(' ').width;

        // Transform display text before measurement for 100% exact alignment
        const transformedWords = activeChunk.words.map(w => {
          let text = w.word;
          if (currentStyle.textTransform === 'uppercase') {
            text = text.toUpperCase();
          } else if (currentStyle.textTransform === 'lowercase') {
            text = text.toLowerCase();
          } else if (currentStyle.textTransform === 'capitalize') {
            text = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
          }
          const width = ctx.measureText(text).width;
          const isActive = playheadTime >= w.start - 0.04 && playheadTime <= w.end + 0.06;
          return {
            ...w,
            displayText: text,
            width,
            isActive
          };
        });

        // Word wrap into clean lines if needed
        const maxLineWidth = canvas.width * 0.86;
        const lines: typeof transformedWords[] = [];
        let currentLine: typeof transformedWords = [];
        let currentLineWidth = 0;

        transformedWords.forEach((tw) => {
          const additionalWidth = currentLine.length === 0 ? tw.width : spaceWidth + tw.width;
          if (currentLine.length > 0 && currentLineWidth + additionalWidth > maxLineWidth) {
            lines.push(currentLine);
            currentLine = [tw];
            currentLineWidth = tw.width;
          } else {
            currentLine.push(tw);
            currentLineWidth += additionalWidth;
          }
        });
        if (currentLine.length > 0) {
          lines.push(currentLine);
        }

        const lineHeight = fontScale * 1.32;
        const totalBlockHeight = lines.length * lineHeight;
        const startY = posY - totalBlockHeight / 2 + lineHeight / 2;

        lines.forEach((lineWords, lineIdx) => {
          const lineWidth = lineWords.reduce((sum, w, idx) => sum + w.width + (idx > 0 ? spaceWidth : 0), 0);
          const lineY = startY + lineIdx * lineHeight;
          let currX = (canvas.width - lineWidth) / 2;

          // Background pill or box rendering
          if (currentStyle.backgroundColor && currentStyle.backgroundColor !== 'transparent') {
            const padX = fontScale * 0.45;
            const padY = fontScale * 0.22;
            const radius = fontScale * 0.25;
            const boxX = currX - padX;
            const boxY = lineY - lineHeight / 2 - padY;
            const boxW = lineWidth + padX * 2;
            const boxH = lineHeight + padY * 2;

            ctx.save();
            ctx.fillStyle = currentStyle.backgroundColor;
            ctx.shadowColor = 'rgba(0,0,0,0.6)';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.roundRect(boxX, boxY, boxW, boxH, radius);
            ctx.fill();
            ctx.restore();
          }

          lineWords.forEach((w) => {
            ctx.save();

            const isHighlighted = w.isActive || w.isCustomEmphasis;
            const wordColor = isHighlighted
              ? (w.highlightColor || currentStyle.highlightColor || '#FACC15')
              : currentStyle.primaryColor;

            const centerX = currX + w.width / 2;
            const centerY = lineY;

            // Viral kinetic animations (Bounce / Pop / Glow)
            if (isHighlighted) {
              if (currentStyle.animationStyle === 'bounce') {
                const scale = 1.15;
                ctx.translate(centerX, centerY);
                ctx.scale(scale, scale);
                ctx.translate(-centerX, -centerY);
              } else if (currentStyle.animationStyle === 'glow') {
                ctx.shadowColor = currentStyle.highlightColor || '#00FFCC';
                ctx.shadowBlur = 24;
              }
            }

            // High-contrast text stroke for 100% readability over any background
            const strokeColor = currentStyle.strokeColor || '#000000';
            const strokeWidth = currentStyle.strokeWidth || Math.max(3, Math.round(fontScale * 0.16));

            ctx.lineWidth = strokeWidth;
            ctx.strokeStyle = strokeColor;
            ctx.lineJoin = 'round';
            ctx.miterLimit = 2;
            ctx.strokeText(w.displayText, currX, lineY);

            // Crisp inner text fill
            ctx.fillStyle = wordColor;
            ctx.fillText(w.displayText, currX, lineY);

            // Auto-injected or custom context emoji floating above word
            const isAutoEmojiEnabled = currentStyle.showEmoji !== false;
            const wordEmoji = w.customEmoji || (isAutoEmojiEnabled ? getWordEmoji(w.word) : null);

            if (wordEmoji && isAutoEmojiEnabled && (w.isActive || w.isCustomEmphasis)) {
              ctx.save();
              const emojiSize = Math.round(fontScale * 0.95);
              ctx.font = `${emojiSize}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'bottom';
              const bounceOffset = currentStyle.animationStyle === 'bounce' ? 8 : 4;
              const emojiY = lineY - fontScale / 2 - bounceOffset;
              ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
              ctx.shadowBlur = 12;
              ctx.shadowOffsetY = 4;
              ctx.fillText(wordEmoji, centerX, emojiY);
              ctx.restore();
            }

            ctx.restore();

            currX += w.width + spaceWidth;
          });
        });
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [wordChunks, currentStyle, currentTime, isPlaying, showCaptionsOverlay, hideBurnedInCaptions]);

  // Spacebar keyboard shortcut for Play/Pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement)?.tagName !== 'INPUT' && (e.target as HTMLElement)?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        onTogglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onTogglePlay]);

  // Pointer Drag Handlers for Interactive Caption Positioning
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return; // Only handle primary mouse click or touch
    dragStartYRef.current = e.clientY;
    hasDraggedRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const diff = Math.abs(e.clientY - dragStartYRef.current);
    if (!hasDraggedRef.current && diff > 6) {
      hasDraggedRef.current = true;
      setIsDraggingCaption(true);
      try {
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
      } catch {
        // Safe fallback in non-pointer-capture environments
      }
    }

    if (hasDraggedRef.current && stageContainerRef.current && onUpdateStylePositionY) {
      const rect = stageContainerRef.current.getBoundingClientRect();
      if (rect.height > 0) {
        const rawY = ((e.clientY - rect.top) / rect.height) * 100;
        const { positionY, snappedTo } = calculateSnappedPositionY(rawY);
        
        if (snappedTo !== null && snappedTo !== activeSnapTarget && enableSoundFx) {
          soundFX.playPop(1.4);
        }
        setActiveSnapTarget(snappedTo);
        onUpdateStylePositionY(positionY);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current !== null) {
      if (hasDraggedRef.current) {
        try {
          (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        setIsDraggingCaption(false);
        setActiveSnapTarget(null);
      } else {
        // Clean single click -> toggle play/pause (or restart if reached end of clip)
        const video = videoRef.current;
        if (video && (video.ended || (video.duration > 0 && Math.abs(video.currentTime - video.duration) < 0.3))) {
          video.currentTime = 0;
          onTimeUpdate(0);
          if (!isPlaying) onTogglePlay();
        } else {
          onTogglePlay();
        }
      }
    }
    dragStartYRef.current = null;
    hasDraggedRef.current = false;
  };

  // Aspect ratio dimensions container mapping - responsive for mobile through 4K screens
  const aspectClasses = {
    '9:16': 'w-full max-w-[280px] sm:max-w-[320px] md:max-w-[350px] lg:max-w-[365px] max-h-[58vh] aspect-[9/16] rounded-[28px] ring-2 ring-white/15 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.85)]',
    '1:1': 'w-full max-w-[320px] sm:max-w-[380px] md:max-w-[420px] max-h-[58vh] aspect-square rounded-2xl ring-1 ring-white/10 shadow-2xl',
    '16:9': 'w-full max-w-[480px] sm:max-w-[600px] md:max-w-[680px] max-h-[58vh] aspect-video rounded-2xl ring-1 ring-white/10 shadow-2xl'
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-[#121419] border border-white/10 rounded-xl shadow-xl">
      {/* Aspect Ratio & Masking Toolbar */}
      <div className="flex items-center gap-1 mb-2 bg-[#0B0C0F] px-2 py-1 rounded-lg border border-white/10 text-xs overflow-x-auto scrollbar-none max-w-full">
        <button
          onClick={() => setAspectRatio('9:16')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition-all shrink-0 ${
            aspectRatio === '9:16'
              ? 'bg-brownie-500/20 text-brownie-400 border border-brownie-500/40 font-bold'
              : 'text-white/60 hover:text-white border border-transparent'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" /> 9:16
        </button>
        <button
          onClick={() => setAspectRatio('1:1')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition-all shrink-0 ${
            aspectRatio === '1:1'
              ? 'bg-brownie-500/20 text-brownie-400 border border-brownie-500/40 font-bold'
              : 'text-white/60 hover:text-white border border-transparent'
          }`}
        >
          <Square className="h-3.5 w-3.5" /> 1:1
        </button>
        <button
          onClick={() => setAspectRatio('16:9')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition-all shrink-0 ${
            aspectRatio === '16:9'
              ? 'bg-brownie-500/20 text-brownie-400 border border-brownie-500/40 font-bold'
              : 'text-white/60 hover:text-white border border-transparent'
          }`}
        >
          <Monitor className="h-3.5 w-3.5" /> 16:9
        </button>

        <span className="w-[1px] h-3.5 bg-white/10 mx-1 shrink-0" />

        {/* Toggle Captions Overlay: ON/OFF */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowCaptionsOverlay(!showCaptionsOverlay);
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all shrink-0 ${
            showCaptionsOverlay
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35 font-semibold shadow-sm'
              : 'bg-white/[0.04] text-white/50 border border-white/5 hover:text-white'
          }`}
          title={showCaptionsOverlay ? 'Hide overlay captions (use if video already has subtitles)' : 'Show animated overlay captions'}
        >
          {showCaptionsOverlay ? <Eye className="h-3.5 w-3.5 text-amber-400" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span>{showCaptionsOverlay ? 'Captions: ON' : 'Captions: OFF'}</span>
        </button>

        {/* Mask Old Burned-in Subtitles */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setHideBurnedInCaptions(!hideBurnedInCaptions);
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all shrink-0 ${
            hideBurnedInCaptions
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35 font-semibold shadow-sm'
              : 'text-white/60 hover:text-white border border-transparent'
          }`}
          title="Cover & mask old hardcoded subtitles on video footage so new captions pop"
        >
          <Eraser className="h-3.5 w-3.5 text-amber-400" />
          <span>{hideBurnedInCaptions ? 'Mask Active' : 'Mask Subs'}</span>
        </button>

        {/* Smart Blurred Ambient Background Toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setUseSmartBlur(!useSmartBlur);
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all shrink-0 ${
            useSmartBlur
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35 font-semibold shadow-sm'
              : 'text-white/60 hover:text-white border border-transparent'
          }`}
          title="Fill vertical 9:16 black bars with ambient blurred background for landscape videos"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
          <span>{useSmartBlur ? 'Blur: ON' : 'Blur: OFF'}</span>
        </button>

        {/* Viral Sound FX Audio Cues Toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            const next = !enableSoundFx;
            setEnableSoundFx(next);
            soundFX.setMuted(!next);
            if (next) soundFX.playPop(1.2);
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all shrink-0 ${
            enableSoundFx
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35 font-semibold shadow-sm'
              : 'text-white/60 hover:text-white border border-transparent'
          }`}
          title="Play energetic pop, whoosh and cash chime audio cues during playback"
        >
          <Volume2 className="h-3.5 w-3.5 text-amber-400" />
          <span>{enableSoundFx ? 'SFX: ON' : 'SFX: OFF'}</span>
        </button>

        {/* Live Jump-Cut Dead Air Skipper Toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setEnableJumpCut(!enableJumpCut);
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all shrink-0 ${
            enableJumpCut
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35 font-semibold shadow-sm'
              : 'text-white/60 hover:text-white border border-transparent'
          }`}
          title="Automatically skip silent gaps (>0.6s) during playback for high-retention pacing"
        >
          <Zap className="h-3.5 w-3.5 text-amber-400" />
          <span>{enableJumpCut ? 'Jump-Cut: ON' : 'Jump-Cut: OFF'}</span>
        </button>
      </div>

      {/* Interactive Caption Position Presets Quick-Bar */}
      <div className="flex items-center gap-1.5 mb-3 bg-[#0B0C0F] px-2.5 py-1 rounded-lg border border-white/10 text-xs max-w-full overflow-x-auto scrollbar-none">
        <span className="text-white/40 text-[11px] font-medium flex items-center gap-1 mr-1">
          <MoveVertical className="h-3 w-3 text-brownie-400" /> Position:
        </span>
        {SNAP_PRESETS.map((preset) => {
          const isSelected = Math.abs((currentStyle.positionY || 70) - preset.value) < 1.0;
          return (
            <button
              key={preset.value}
              onClick={(e) => {
                e.stopPropagation();
                if (onUpdateStylePositionY) {
                  onUpdateStylePositionY(preset.value);
                  if (enableSoundFx) soundFX.playPop(1.2);
                }
              }}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-all shrink-0 ${
                isSelected
                  ? 'bg-brownie-500 text-black font-bold shadow-sm'
                  : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
              }`}
              title={preset.description}
            >
              {preset.label}
            </button>
          );
        })}
        <span className="text-white/30 text-[10px] ml-1 hidden sm:inline">
          (or drag vertically on preview)
        </span>
      </div>

      {/* Video Screen Container - Click to Toggle Play/Pause, Pointer Drag to Move Captions */}
      <div 
        ref={stageContainerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartYRef.current = null;
          hasDraggedRef.current = false;
          setIsDraggingCaption(false);
          setActiveSnapTarget(null);
        }}
        className={`relative overflow-hidden bg-black transition-all cursor-pointer group select-none touch-none ${aspectClasses[aspectRatio]}`}
      >
        {/* Sleek Smartphone Dynamic Island Pill (9:16 Mobile Framing) */}
        {aspectRatio === '9:16' && (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-16 h-3 bg-black/85 backdrop-blur-md rounded-full z-30 border border-white/15 pointer-events-none flex items-center justify-center gap-1.5 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
            <span className="w-1 h-1 rounded-full bg-blue-400/40" />
          </div>
        )}

        {videoUrl ? (
          <>
            {/* Ambient Zoomed & Blurred Duplicate Video Background */}
            {useSmartBlur && aspectRatio !== '16:9' && (
              <video
                ref={blurredVideoRef}
                src={videoUrl}
                muted
                playsInline
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-2xl scale-125 opacity-70 pointer-events-none transition-all duration-300"
              />
            )}

            <video
              ref={videoRef}
              src={videoUrl}
              onLoadedMetadata={handleLoadedMetadata}
              onLoadedData={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onEnded={() => {
                if (isExporting) return;
                onTimeUpdate(0);
                if (videoRef.current) videoRef.current.currentTime = 0;
                if (blurredVideoRef.current) blurredVideoRef.current.currentTime = 0;
                if (isPlaying) onTogglePlay();
              }}
              onError={() => {
                if (videoUrl?.includes('raw.githubusercontent.com')) {
                  setVideoUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
                }
              }}
              className={`absolute inset-0 w-full h-full z-10 transition-all ${
                useSmartBlur && aspectRatio !== '16:9'
                  ? 'object-contain'
                  : 'object-cover'
              }`}
              playsInline
            />
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0B0C0F]">
            <div className="h-12 w-12 rounded-full bg-brownie-500/10 flex items-center justify-center text-brownie-400 mb-2">
              <Play className="h-6 w-6 ml-1" />
            </div>
            <p className="text-xs font-semibold text-white">Sample Video Preview Stage</p>
          </div>
        )}

        {/* Big Centered Play / Replay Button Overlay when Paused or Ended */}
        {(!isPlaying || (videoRef.current && (videoRef.current.ended || (videoRef.current.duration > 0 && Math.abs(videoRef.current.currentTime - videoRef.current.duration) < 0.3)))) && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[1px] transition-all z-20 pointer-events-none">
            <div className="h-14 w-14 rounded-full bg-[var(--accent-color)] text-[var(--btn-text)] flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform">
              {(videoRef.current && (videoRef.current.ended || (videoRef.current.duration > 0 && Math.abs(videoRef.current.currentTime - videoRef.current.duration) < 0.3))) ? (
                <RotateCcw className="h-7 w-7 text-[var(--btn-text)]" />
              ) : (
                <Play className="h-7 w-7 ml-1 fill-current text-[var(--btn-text)]" />
              )}
            </div>
          </div>
        )}

        {/* Burned-in Subtitles Cover Mask Layer */}
        {hideBurnedInCaptions && (
          <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-black via-black/95 to-transparent z-[5] pointer-events-none transition-all duration-300" />
        )}

        {/* Caption Vertical Guide & Snap Line Overlay */}
        {(isDraggingCaption || activeSnapTarget !== null) && (
          <div 
            className="absolute inset-x-0 pointer-events-none z-20 flex items-center transition-all duration-75"
            style={{ top: `${currentStyle.positionY || 70}%` }}
          >
            <div className={`w-full border-b-2 border-dashed ${
              activeSnapTarget !== null ? 'border-[var(--accent-color)] shadow-[0_0_12px_var(--accent-glow)]' : 'border-[var(--accent-color)]/80'
            }`} />
            <div className="absolute right-3 -top-3.5 bg-[var(--bg-elevated)] backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-bold text-[var(--accent-color)] border border-[var(--border-subtle)] shadow-lg flex items-center gap-1">
              <MoveVertical className="h-2.5 w-2.5 text-[var(--accent-color)]" />
              <span>{getPositionPresetLabel(currentStyle.positionY || 70)}</span>
              {activeSnapTarget !== null && <span className="text-[var(--text-muted)] font-normal">Snapped!</span>}
            </div>
          </div>
        )}

        {/* Real-time Overlay Canvas */}
        <canvas
          ref={canvasRef}
          width={canvasDimensions.width}
          height={canvasDimensions.height}
          className="absolute inset-0 h-full w-full pointer-events-none object-contain z-10"
        />

        {/* Active Preset Tag Overlay */}
        <div className="absolute top-3 left-3 z-30 bg-[var(--bg-elevated)] backdrop-blur-md border border-[var(--border-subtle)] text-[10px] font-bold text-[var(--accent-color)] px-2 py-0.5 rounded-md flex items-center gap-1.5 shadow-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-color)]"></span>
          {currentStyle.name}
        </div>
      </div>

      {/* Compact Video Playback Controls Bar */}
      <div className="mt-3 flex items-center gap-2.5 w-full bg-[var(--bg-elevated)] px-3 py-2 rounded-xl border border-[var(--border-subtle)] shadow-lg text-[var(--text-primary)]">
        <button
          onClick={onTogglePlay}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-color)] text-[var(--btn-text)] hover:scale-105 transition-transform font-bold shadow shrink-0"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 ml-0.5 fill-current" />}
        </button>

        <button
          onClick={() => { if (isPlaying) onTogglePlay(); onTimeUpdate(0); }}
          className="flex h-7 w-7 items-center justify-center rounded-md bg-white/5 hover:bg-white/10 text-white/60 transition-colors shrink-0"
          title="Restart from beginning"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <button
          onClick={() => setIsMuted(!isMuted)}
          className="flex h-7 w-7 items-center justify-center rounded-md bg-white/5 hover:bg-white/10 text-white/80 transition-colors shrink-0"
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX className="h-3.5 w-3.5 text-red-400" /> : <Volume2 className="h-3.5 w-3.5 text-brownie-400" />}
        </button>

        <input
          type="range"
          min="0"
          max={String(videoRef.current?.duration || (words.length > 0 ? words[words.length - 1].end + 1 : 10))}
          step="0.05"
          value={currentTime}
          onMouseDown={() => { if (isPlaying) onTogglePlay(); }}
          onChange={(e) => onTimeUpdate(parseFloat(e.target.value))}
          className="w-full accent-brownie-500 cursor-pointer h-1.5 bg-white/10 rounded-lg"
        />

        <span className="text-[11px] font-mono text-white/60 shrink-0 select-none">
          {formatTimestamp(currentTime)} / {formatTimestamp(videoRef.current?.duration || (words.length > 0 ? words[words.length - 1].end + 1 : 10))}
        </span>
      </div>

      {/* Prominent Auto-Caption Button + Live Progress Status */}
      {onExtractVideoTextTracks && (
        <div className="mt-2 w-full space-y-2">
          {words.length === 0 ? (
            <button
              onClick={handleStartBrowserSpeechRecognition}
              disabled={isTranscribing}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg border ${
                isTranscribing
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 cursor-not-allowed'
                  : 'bg-gradient-to-r from-brownie-600 to-brownie-400 hover:from-brownie-500 hover:to-brownie-300 text-black border-transparent shadow-brownie-500/20'
              }`}
            >
              <Sparkles className={`h-4 w-4 ${isTranscribing ? 'animate-spin' : ''}`} />
              {isTranscribing
                ? (transcribeStatus || '⚡ Transcribing Video Audio with Whisper AI...')
                : '⚡ Auto-Generate Captions from Video Audio (AI)'}
            </button>
          ) : (
            <div className="flex items-center justify-between px-2.5 py-1.5 bg-white/[0.03] rounded-lg border border-white/5 text-xs">
              <span className="text-white/50 text-[11px] flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" />
                Captions Synced ({words.length} words)
              </span>
              <button
                onClick={handleStartBrowserSpeechRecognition}
                disabled={isTranscribing}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                title="Re-run AI speech recognition from video audio"
              >
                <Sparkles className={`h-3 w-3 text-brownie-400 ${isTranscribing ? 'animate-spin' : ''}`} />
                {isTranscribing ? (transcribeStatus || 'Transcribing...') : 'Re-transcribe Audio'}
              </button>
            </div>
          )}

          {transcribeError && (
            <div className="w-full bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2 text-xs text-red-300 space-y-1 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <span className="font-bold flex items-center gap-1.5 text-red-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Transcription Notice
                </span>
                <button
                  onClick={() => setTranscribeError(null)}
                  className="text-white/40 hover:text-white text-xs px-1"
                >
                  ✕
                </button>
              </div>
              <p className="text-[11px] text-white/80">{transcribeError}</p>
              <p className="text-[10px] text-white/50">
                Tip: You can also click <strong>Paste</strong> in the editor to paste your script or upload an <strong>.srt / .ass</strong> file in the header!
              </p>
            </div>
          )}

          {isTranscribing && (
            <div className="w-full bg-[#0B0C0F] border border-amber-500/20 rounded-xl px-3 py-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-amber-300 font-semibold flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse inline-block" />
                  {transcribeStatus || 'Initializing Whisper AI Model...'}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-white/40 font-mono text-[10px]">In-Browser · Zero Cloud Upload</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsTranscribing(false);
                      setTranscribeStatus(null);
                      setTranscribeError('AI transcription skipped. You can paste your transcript or upload an .srt file anytime.');
                    }}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-white/10 hover:bg-rose-500/30 text-zinc-300 hover:text-white transition-colors"
                  >
                    Skip / Cancel
                  </button>
                </div>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-500 to-brownie-400 rounded-full animate-pulse w-3/5" />
              </div>
              <p className="text-[10px] text-white/50 leading-relaxed">
                ℹ️ <strong>First-time setup:</strong> Downloading the ~40MB Whisper AI model directly into your browser cache. Once finished, future video transcriptions are cached and instant!
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Contextual Emoji Knowledge Base for Automated Visual Accents
const getWordEmoji = (wordStr: string): string | null => {
  const clean = wordStr.toLowerCase().replace(/[^a-z0-9]/g, '');
  const emojiMap: Record<string, string> = {
    money: '💰',
    cash: '💵',
    dollar: '💵',
    dollars: '💵',
    rich: '🤑',
    profit: '📈',
    growth: '🚀',
    win: '🏆',
    winner: '🥇',
    gold: '🪙',
    million: '💎',
    billion: '🏦',
    fire: '🔥',
    lit: '🔥',
    hot: '🌶️',
    boom: '💥',
    crazy: '🤯',
    insane: '⚡',
    secret: '🤫',
    look: '👀',
    watch: '👁️',
    hack: '⚡',
    ai: '🤖',
    robot: '🤖',
    brain: '🧠',
    think: '💡',
    idea: '💡',
    fast: '⚡',
    speed: '🏎️',
    love: '❤️',
    heart: '💖',
    warning: '⚠️',
    danger: '🚨',
    stop: '🛑',
    no: '❌',
    yes: '✅',
    party: '🎉',
    celebrate: '🥳',
    game: '🎮',
    play: '🕹️',
    video: '🎬',
    camera: '📹',
    phone: '📱',
    music: '🎵',
    sound: '🔊',
    target: '🎯',
    goal: '🥅',
    crown: '👑',
    king: '👑',
    queen: '👸',
    star: '⭐',
    magic: '✨',
    power: '💪',
    workout: '🏋️',
    eat: '🍔',
    food: '🍕',
    coffee: '☕',
    code: '💻',
    laptop: '💻',
    work: '💼',
    business: '📊',
    chart: '📉'
  };
  return emojiMap[clean] || null;
};
