import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Header } from './components/Header';
import { Breadcrumbs } from './components/Breadcrumbs';
import { MediaUploader } from './components/MediaUploader';
import { VideoStage } from './components/VideoStage';
import { TranscriptEditor } from './components/TranscriptEditor';
import { StylePicker } from './components/StylePicker';
import { Timeline } from './components/Timeline';
import { CAPTION_STYLES, INITIAL_WORDS } from './data/presets';
import { CaptionStyle, Word } from './types/studio';
import { PageRoute } from './types/routes';
import { getRouteFromPath, navigateToRoute } from './services/router';
import { updateSeoForRoute } from './services/seoManager';
import { aiTranscriber } from './services/aiTranscriber';
import { trimAndExportVideoClip } from './services/videoCutter';
import { exportBurnedInVideo } from './services/videoExporter';
import { ExportProgressModal } from './components/ExportProgressModal';
import { createHistory, pushState, undo, redo, canUndo, canRedo, saveProjectState, loadProjectState } from './services/historyManager';
import { getActiveTheme, applyTheme } from './utils/theme';
import confetti from 'canvas-confetti';
import { FileText, Layers, Sparkles, Film, Building2, ShieldCheck, Heart } from 'lucide-react';

// Code-split heavy secondary views to optimize bundle size
const StylesGalleryPage = lazy(() => import('./components/StylesGalleryPage').then(m => ({ default: m.StylesGalleryPage })));
const FeaturesPage = lazy(() => import('./components/FeaturesPage').then(m => ({ default: m.FeaturesPage })));
const PricingPage = lazy(() => import('./components/PricingPage').then(m => ({ default: m.PricingPage })));
const YouTubeStudio = lazy(() => import('./components/YouTubeStudio').then(m => ({ default: m.YouTubeStudio })));
const ThumbnailMaker = lazy(() => import('./components/ThumbnailMaker').then(m => ({ default: m.ThumbnailMaker })));
const ToolsSuite = lazy(() => import('./components/ToolsSuite').then(m => ({ default: m.ToolsSuite })));

const LoadingFallback: React.FC = () => (
  <div className="flex flex-col items-center justify-center p-16 space-y-4">
    <div className="h-8 w-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
    <span className="text-xs text-white/50 font-mono">Loading studio module...</span>
  </div>
);

export const App: React.FC = () => {
  // Page slug router state ('studio' = '/', 'styles' = '/styles', 'features' = '/features', 'pricing' = '/pricing')
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() => {
    if (typeof window !== 'undefined') {
      return getRouteFromPath(window.location.pathname);
    }
    return 'studio';
  });

  const [activeTab, setActiveTab] = useState<'editor' | 'thumbnails' | 'tools' | 'youtube'>('editor');
  const [videoUrl, setVideoUrl] = useState<string | null>(() => {
    const base = (import.meta as any).env?.BASE_URL;
    return base ? `${base.replace(/\/$/, '')}/download_test.mp4` : './download_test.mp4';
  });
  const [editorSidebarTab, setEditorSidebarTab] = useState<'transcript' | 'styles'>('transcript');
  const [words, setWords] = useState<Word[]>(INITIAL_WORDS);
  const [currentStyle, setCurrentStyle] = useState<CaptionStyle>(CAPTION_STYLES[0]);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportModalState, setExportModalState] = useState<{
    isOpen: boolean;
    status: 'rendering' | 'completed' | 'error';
    progress: number;
    fileName?: string;
    downloadUrl?: string | null;
    errorMessage?: string;
  }>({
    isOpen: false,
    status: 'rendering',
    progress: 0,
    fileName: '',
    downloadUrl: null,
    errorMessage: '',
  });
  const exportAbortControllerRef = useRef<AbortController | null>(null);
  const [trimRange, setTrimRange] = useState<{ start: number; end: number }>({ start: 0, end: 10 });
  const [autoTranscribeTrigger, setAutoTranscribeTrigger] = useState<number>(0);
  const stageRefs = useRef<{ video: HTMLVideoElement | null; canvas: HTMLCanvasElement | null }>({ video: null, canvas: null });
  const [history, setHistory] = useState(() => createHistory<Word[]>(INITIAL_WORDS));

  // Initialize and synchronize theme, router & SEO metadata on mount
  useEffect(() => {
    applyTheme(getActiveTheme());
    updateSeoForRoute(currentRoute);

    const handlePopState = () => {
      const route = getRouteFromPath(window.location.pathname);
      setCurrentRoute(route);
      updateSeoForRoute(route);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentRoute]);

  // Preload secondary route chunks on idle to make tab switching instant with zero spinner lag
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const preloadSecondaryModules = () => {
        import('./components/StylesGalleryPage');
        import('./components/FeaturesPage');
        import('./components/PricingPage');
        import('./components/YouTubeStudio');
        import('./components/ThumbnailMaker');
        import('./components/ToolsSuite');
      };
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(preloadSecondaryModules);
      } else {
        setTimeout(preloadSecondaryModules, 1000);
      }
    }
  }, []);

  const handleTogglePlay = () => {
    if (stageRefs.current.video) {
      const v = stageRefs.current.video;
      // If at end of video or ended, rewind to beginning and start playing smoothly
      if (v.ended || (videoDuration > 0 && Math.abs(v.currentTime - videoDuration) < 0.3)) {
        v.currentTime = 0;
        setCurrentTime(0);
        setIsPlaying(true);
        v.play().catch(() => {});
        return;
      }
    }
    setIsPlaying(prev => !prev);
  };

  const handleNavigate = (route: PageRoute) => {
    setCurrentRoute(route);
    navigateToRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Auto-restore project state from localStorage on load if available
  useEffect(() => {
    try {
      const saved = loadProjectState();
      if (saved && Array.isArray(saved.words) && saved.words.length > 0) {
        const isValid = saved.words.every(w => w && typeof w.word === 'string');
        if (isValid) {
          setWords(saved.words);
          setHistory(createHistory<Word[]>(saved.words));
        }
        if (saved.styleId) {
          const matched = CAPTION_STYLES.find(s => s.id === saved.styleId);
          if (matched) setCurrentStyle(matched);
        }
        if (saved.trimRange && typeof saved.trimRange.start === 'number' && typeof saved.trimRange.end === 'number') {
          setTrimRange(saved.trimRange);
        }
      }
    } catch (err) {
      console.warn('Safe fallback on corrupted state:', err);
    }
  }, []);

  // Update words with history push and auto-save
  const setWordsWithHistory = (newWordsOrUpdater: Word[] | ((prev: Word[]) => Word[])) => {
    setWords(prevWords => {
      const nextWords = typeof newWordsOrUpdater === 'function' ? newWordsOrUpdater(prevWords) : newWordsOrUpdater;
      setHistory(prevHistory => pushState(prevHistory, nextWords));
      saveProjectState({
        words: nextWords,
        styleId: currentStyle.id,
        trimRange
      });
      return nextWords;
    });
  };

  const handleUndo = () => {
    if (canUndo(history)) {
      const { history: nextHistory, state } = undo(history);
      setHistory(nextHistory);
      setWords(state);
      saveProjectState({ words: state, styleId: currentStyle.id, trimRange });
    }
  };

  const handleRedo = () => {
    if (canRedo(history)) {
      const { history: nextHistory, state } = redo(history);
      setHistory(nextHistory);
      setWords(state);
      saveProjectState({ words: state, styleId: currentStyle.id, trimRange });
    }
  };

  // Keyboard shortcut for Undo / Redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [history]);

  const handleMediaSelect = (file: File) => {
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    // 1. Immediately empty out previous/demo captions so they don't linger on a new video
    setWordsWithHistory([]);
    setCurrentTime(0);
    setIsPlaying(false);
    setActiveTab('editor');
    handleNavigate('studio');
    // 2. Automatically trigger AI audio transcription on the newly uploaded video
    setAutoTranscribeTrigger(prev => prev + 1);
  };

  const handleUploadSubtitleFile = async (file: File) => {
    const text = await file.text();
    const isSrt = file.name.endsWith('.srt');
    const isAss = file.name.endsWith('.ass') || file.name.endsWith('.ssa');
    const parsedWords: Word[] = [];

    if (isSrt) {
      const blocks = text.trim().split(/\r?\n\r?\n/);
      blocks.forEach((block, bIdx) => {
        const lines = block.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        if (lines.length < 2) return;
        const timeLine = lines[0].includes('-->') ? lines[0] : lines[1];
        const contentLines = lines[0].includes('-->') ? lines.slice(1) : lines.slice(2);
        const timeParts = timeLine.split('-->').map(s => s.trim());
        if (timeParts.length === 2) {
          const parseSrtSec = (tStr: string) => {
            const [time, msStr] = tStr.split(/[,.]/);
            const [hrs, mins, secs] = time.split(':').map(Number);
            const ms = Number(msStr || 0);
            return (hrs || 0) * 3600 + (mins || 0) * 60 + (secs || 0) + ms / 1000;
          };
          const start = parseSrtSec(timeParts[0]);
          const end = parseSrtSec(timeParts[1]);
          const rawWords = contentLines.join(' ').replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean);
          const durPerWord = (end - start) / (rawWords.length || 1);
          rawWords.forEach((w, wIdx) => {
            parsedWords.push({
              id: `word_srt_${bIdx}_${wIdx}_${Date.now()}`,
              word: w,
              start: parseFloat((start + wIdx * durPerWord).toFixed(2)),
              end: parseFloat((start + (wIdx + 1) * durPerWord).toFixed(2))
            });
          });
        }
      });
    } else if (isAss) {
      const lines = text.split(/\r?\n/);
      let inEvents = false;
      lines.forEach((line) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('[')) {
          inEvents = trimmed.toLowerCase() === '[events]';
          return;
        }
        if (!inEvents || !trimmed.startsWith('Dialogue:')) return;
        const parts = trimmed.substring(9).split(',');
        if (parts.length >= 10) {
          const startStr = parts[1].trim();
          const endStr = parts[2].trim();
          const rawDialogue = parts.slice(9).join(',').trim();
          const cleanText = rawDialogue.replace(/\{[^}]+\}/g, '').replace(/\\N/gi, ' ').trim();
          const parseAssSec = (tStr: string) => {
            const [hrs, mins, rest] = tStr.split(':').map(Number);
            const [secs, ms] = (rest || 0).toString().split('.').map(Number);
            return (hrs || 0) * 3600 + (mins || 0) * 60 + (secs || 0) + (ms || 0) / 100;
          };
          const start = parseAssSec(startStr);
          const end = parseAssSec(endStr);
          const rawWords = cleanText.split(/\s+/).filter(Boolean);
          const dur = (end - start) / (rawWords.length || 1);
          rawWords.forEach((w, idx) => {
            parsedWords.push({
              id: `word_ass_${parsedWords.length}_${Date.now()}`,
              word: w,
              start: parseFloat((start + idx * dur).toFixed(2)),
              end: parseFloat((start + (idx + 1) * dur).toFixed(2))
            });
          });
        }
      });
    }

    if (parsedWords.length > 0) {
      setWordsWithHistory(parsedWords);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
  };

  const handleUseDemo = () => {
    const base = (import.meta as any).env?.BASE_URL;
    setVideoUrl(base ? `${base.replace(/\/$/, '')}/download_test.mp4` : './download_test.mp4');
    setWordsWithHistory(INITIAL_WORDS);
    setCurrentTime(0);
    setActiveTab('editor');
    handleNavigate('studio');
  };

  const handleUpdateWord = (id: string, newWord: string) => {
    setWordsWithHistory(prev => prev.map(w => w.id === id ? { ...w, word: newWord } : w));
  };

  const handleDeleteWord = (id: string) => {
    setWordsWithHistory(prev => prev.filter(w => w.id !== id));
  };

  const handleToggleHighlight = (id: string) => {
    setWordsWithHistory(prev => prev.map(w => {
      if (w.id === id) {
        return {
          ...w,
          isCustomEmphasis: !w.isCustomEmphasis,
          highlightColor: !w.isCustomEmphasis ? '#FACC15' : undefined
        };
      }
      return w;
    }));
  };

  const handleAddWord = () => {
    const lastWord = words[words.length - 1];
    const newStart = lastWord ? lastWord.end + 0.1 : currentTime;
    const newEnd = newStart + 0.5;
    const newWordObj: Word = {
      id: `w_custom_${Date.now()}`,
      word: 'New',
      start: parseFloat(newStart.toFixed(2)),
      end: parseFloat(newEnd.toFixed(2))
    };
    setWordsWithHistory([...words, newWordObj]);
  };

  const handleSetCustomTranscript = (text: string) => {
    const rawTokens = text.trim().split(/\s+/).filter(Boolean);
    if (rawTokens.length === 0) return;
    const duration = videoDuration > 0 ? videoDuration : 15;
    const durPerWord = Math.max(0.25, (duration - 1) / rawTokens.length);
    let curTime = 0.2;
    const newWordsArr: Word[] = [];

    rawTokens.forEach((token, idx) => {
      const start = curTime;
      const end = curTime + durPerWord;
      newWordsArr.push({
        id: `word_custom_${idx}_${Date.now()}`,
        word: token,
        start: parseFloat(start.toFixed(2)),
        end: parseFloat(end.toFixed(2))
      });
      curTime = end + 0.05;
    });

    setWordsWithHistory(newWordsArr);
    setCurrentTime(0);
  };

  const handleExportSRT = () => {
    let srt = '';
    const chunkSize = 4;
    for (let i = 0; i < words.length; i += chunkSize) {
      const chunk = words.slice(i, i + chunkSize);
      const startSec = chunk[0].start;
      const endSec = chunk[chunk.length - 1].end;
      const text = chunk.map(w => w.word).join(' ');
      const formatTime = (sec: number) => {
        const hrs = Math.floor(sec / 3600);
        const mins = Math.floor((sec % 3600) / 60);
        const secs = Math.floor(sec % 60);
        const ms = Math.floor((sec % 1) * 1000);
        return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
      };
      srt += `${Math.floor(i / chunkSize) + 1}\n`;
      srt += `${formatTime(startSec)} --> ${formatTime(endSec)}\n`;
      srt += `${text}\n\n`;
    }

    const blob = new Blob([srt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'brownieAI_captions.srt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportASS = () => {
    let ass = `[Script Info]
Title: brownieAI Custom Styled Captions
ScriptType: v4.00+
WrapStyle: 0
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.601
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${currentStyle.fontFamily.split(',')[0].trim()},${currentStyle.fontSize * 1.5},&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,${currentStyle.strokeWidth || 4},2,2,10,10,120,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

    const formatAssTime = (sec: number) => {
      const hrs = Math.floor(sec / 3600);
      const mins = Math.floor((sec % 3600) / 60);
      const secs = Math.floor(sec % 60);
      const ms = Math.floor((sec % 1) * 100);
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
    };

    const chunkSize = 3;
    for (let i = 0; i < words.length; i += chunkSize) {
      const chunk = words.slice(i, i + chunkSize);
      const startSec = chunk[0].start;
      const endSec = chunk[chunk.length - 1].end;
      const text = chunk.map(w => w.word).join(' ');
      ass += `Dialogue: 0,${formatAssTime(startSec)},${formatAssTime(endSec)},Default,,0,0,0,,${text}\n`;
    }

    const blob = new Blob([ass], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'brownieAI_styled.ass';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportVideo = async () => {
    if (!stageRefs.current.video || !stageRefs.current.canvas) {
      alert('Video player is not initialized yet. Please allow the preview to load.');
      return;
    }

    const abortController = new AbortController();
    exportAbortControllerRef.current = abortController;

    setExportModalState({
      isOpen: true,
      status: 'rendering',
      progress: 0,
      fileName: '',
      downloadUrl: null,
      errorMessage: '',
    });
    setIsExporting(true);

    try {
      const rawDuration = videoDuration > 0 ? videoDuration : (stageRefs.current.video?.duration || 0);
      const endTime = (Number.isFinite(rawDuration) && rawDuration > 0) ? rawDuration : 10;
      const result = await exportBurnedInVideo({
        videoElement: stageRefs.current.video,
        captionCanvas: stageRefs.current.canvas,
        aspectRatio,
        startTime: 0,
        endTime,
        signal: abortController.signal,
        onProgress: (p) => {
          setExportModalState(prev => ({ ...prev, progress: p }));
        }
      });

      const downloadUrl = URL.createObjectURL(result.blob);

      // Trigger automatic browser file download
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = result.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });

      setExportModalState({
        isOpen: true,
        status: 'completed',
        progress: 100,
        fileName: result.fileName,
        downloadUrl,
      });
    } catch (err: any) {
      if (abortController.signal.aborted) {
        setExportModalState(prev => ({ ...prev, isOpen: false }));
        return;
      }
      console.error('Video export error:', err);
      setExportModalState({
        isOpen: true,
        status: 'error',
        progress: 0,
        errorMessage: err?.message || 'Video export encountered an issue during compositing.',
      });
    } finally {
      setIsExporting(false);
      exportAbortControllerRef.current = null;
    }
  };

  const handleCancelExport = () => {
    if (exportAbortControllerRef.current) {
      exportAbortControllerRef.current.abort();
    }
    setIsExporting(false);
    setExportModalState(prev => ({ ...prev, isOpen: false }));
  };

  const handleDownloadAgain = () => {
    if (exportModalState.downloadUrl && exportModalState.fileName) {
      const a = document.createElement('a');
      a.href = exportModalState.downloadUrl;
      a.download = exportModalState.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      confetti({ particleCount: 100, spread: 60, origin: { y: 0.6 } });
    }
  };

  const handleCloseExportModal = () => {
    if (exportModalState.status === 'rendering') {
      handleCancelExport();
      return;
    }
    setExportModalState(prev => ({ ...prev, isOpen: false }));
  };

  const handleTrimVideo = async (start: number, end: number) => {
    if (!videoUrl) return;
    try {
      const result = await trimAndExportVideoClip(
        videoUrl,
        start,
        end
      );
      const downloadUrl = URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = result.fileName;
      a.click();
      URL.revokeObjectURL(downloadUrl);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } catch (err: any) {
      console.warn('Trim note:', err);
    }
  };

  const handleApplyScriptToEditor = (scriptText: string) => {
    const rawTokens = scriptText.trim().split(/\s+/).filter(Boolean);
    if (rawTokens.length === 0) return;
    const durPerWord = 0.36;
    let curTime = 0.1;
    const newWordsArr: Word[] = [];

    rawTokens.forEach((token, idx) => {
      const start = curTime;
      const end = curTime + durPerWord;
      newWordsArr.push({
        id: `word_yt_${idx}_${Date.now()}`,
        word: token,
        start: parseFloat(start.toFixed(2)),
        end: parseFloat(end.toFixed(2)),
        isCustomEmphasis: idx < 3 ? true : undefined,
        highlightColor: idx < 3 ? '#FACC15' : undefined
      });
      curTime = end + 0.04;
    });

    if (newWordsArr.length > 0) {
      setWordsWithHistory(newWordsArr);
      setCurrentTime(0);
      setActiveTab('editor');
      handleNavigate('studio');
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
    }
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-200">
      {/* Top Application Header with 4-Page Navigation Slugs & CTAs */}
      <Header
        currentRoute={currentRoute}
        onNavigate={handleNavigate}
        activeStudioTab={activeTab}
        onSelectStudioTab={setActiveTab}
        onExportVideo={handleExportVideo}
        onExportSRT={handleExportSRT}
        onUploadFile={handleMediaSelect}
        onUploadSubtitleFile={handleUploadSubtitleFile}
        isExporting={isExporting}
        canUndo={canUndo(history)}
        canRedo={canRedo(history)}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />

      {/* Accessible Breadcrumb Bar */}
      <Breadcrumbs currentRoute={currentRoute} onNavigate={handleNavigate} />

      <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] 2xl:max-w-[1800px] mx-auto w-full">
        {/* PAGE 1: / (STUDIO WORKSPACE) */}
        {currentRoute === 'studio' && (
          <div>
            {!videoUrl ? (
              <div className="py-12">
                <MediaUploader
                  onMediaSelect={handleMediaSelect}
                  onSubtitleSelect={handleUploadSubtitleFile}
                  onUseDemo={handleUseDemo}
                />
              </div>
            ) : (
              <div className="space-y-6">
                {/* Single Clear H1 Heading on Studio Page */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] tracking-tight flex items-center gap-2">
                      <span>AI Video Captioning &amp; Viral Shorts Editing Studio</span>
                      <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-[var(--accent-color)] text-[var(--btn-text)] border border-[var(--border-bright)] shadow-sm font-mono">
                        Live v1.0
                      </span>
                    </h1>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      In-browser neural speech recognition · Alex Hormozi &amp; MrBeast presets · 100% private WebGPU processing
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <button
                      onClick={() => handleNavigate('styles')}
                      className="text-[var(--text-primary)] hover:opacity-90 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:bg-white/10 transition-colors font-semibold"
                    >
                      Browse 20+ Styles →
                    </button>
                    <button
                      onClick={() => handleNavigate('features')}
                      className="text-[var(--btn-text)] hover:opacity-95 font-black px-3 py-1.5 rounded-lg bg-[var(--accent-color)] shadow-md shadow-[var(--accent-glow)] transition-all hover:scale-105"
                    >
                      YouTube Suite →
                    </button>
                  </div>
                </div>

                {activeTab === 'editor' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      {/* Left: Video Player Stage */}
                      <div className="lg:col-span-7 flex flex-col justify-center">
                        <VideoStage
                          videoUrl={videoUrl}
                          setVideoUrl={setVideoUrl}
                          words={words}
                          currentStyle={currentStyle}
                          currentTime={currentTime}
                          isPlaying={isPlaying}
                          onTimeUpdate={setCurrentTime}
                          onTogglePlay={handleTogglePlay}
                          aspectRatio={aspectRatio}
                          setAspectRatio={setAspectRatio}
                          onExtractVideoTextTracks={(extractedWords) => setWordsWithHistory(extractedWords)}
                          onVideoDurationChange={setVideoDuration}
                          onRegisterStageRefs={(refs) => { stageRefs.current = refs; }}
                          onUpdateStylePositionY={(posY) => setCurrentStyle(prev => ({ ...prev, positionY: posY }))}
                          autoTranscribeTrigger={autoTranscribeTrigger}
                          isExporting={isExporting}
                        />
                      </div>

                      {/* Right: Transcript / Caption Styles Unified Inspector */}
                      <div className="lg:col-span-5 flex flex-col min-h-0 space-y-3">
                        <div className="flex items-center justify-between bg-[#042845] p-1 rounded-xl border border-[#FFF0D5]/15 shadow-inner">
                          <div className="flex items-center gap-1 w-full">
                            <button
                              onClick={() => setEditorSidebarTab('transcript')}
                              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                                editorSidebarTab === 'transcript'
                                  ? 'bg-[#F5E500] text-[#07518A] shadow-md shadow-[#F5E500]/20 font-black'
                                  : 'text-[#FFF0D5]/70 hover:text-[#FFF0D5]'
                              }`}
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>Transcript</span>
                            </button>
                            <button
                              onClick={() => setEditorSidebarTab('styles')}
                              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                                editorSidebarTab === 'styles'
                                  ? 'bg-[#F5E500] text-[#07518A] shadow-md shadow-[#F5E500]/20 font-black'
                                  : 'text-[#FFF0D5]/70 hover:text-[#FFF0D5]'
                              }`}
                            >
                              <Layers className="h-3.5 w-3.5" />
                              <span>Caption Styles</span>
                            </button>
                          </div>
                        </div>

                        {editorSidebarTab === 'transcript' ? (
                          <TranscriptEditor
                            words={words}
                            currentTime={currentTime}
                            onTimeSeek={(t) => {
                              setCurrentTime(t);
                              setIsPlaying(false);
                            }}
                            onUpdateWord={handleUpdateWord}
                            onDeleteWord={handleDeleteWord}
                            onToggleHighlight={handleToggleHighlight}
                            onAddWord={handleAddWord}
                            onSetCustomTranscript={handleSetCustomTranscript}
                            onSetWords={setWordsWithHistory}
                            currentStyle={currentStyle}
                            onOpenStylePicker={() => setEditorSidebarTab('styles')}
                          />
                        ) : (
                          <StylePicker
                            currentStyle={currentStyle}
                            onSelectStyle={setCurrentStyle}
                            onUpdateStyleParams={(params) => setCurrentStyle(prev => ({ ...prev, ...params }))}
                          />
                        )}
                      </div>
                    </div>

                    {/* Multi-Track Timeline & Clipper Section */}
                    <Timeline
                      words={words}
                      currentTime={currentTime}
                      duration={videoDuration > 0 ? videoDuration : (words.length > 0 ? words[words.length - 1].end + 1 : 10)}
                      isPlaying={isPlaying}
                      onTimeSeek={setCurrentTime}
                      onTogglePlay={() => setIsPlaying(!isPlaying)}
                      onTrimVideo={handleTrimVideo}
                      onWordsChange={setWordsWithHistory}
                    />
                  </div>
                )}

                {activeTab === 'thumbnails' && (
                  <Suspense fallback={<LoadingFallback />}>
                    <ThumbnailMaker
                      videoUrl={videoUrl}
                      words={words}
                      currentTime={currentTime}
                    />
                  </Suspense>
                )}

                {activeTab === 'tools' && (
                  <Suspense fallback={<LoadingFallback />}>
                    <ToolsSuite onExportSRT={handleExportSRT} onExportASS={handleExportASS} />
                  </Suspense>
                )}

                {activeTab === 'youtube' && (
                  <Suspense fallback={<LoadingFallback />}>
                    <YouTubeStudio
                      currentWords={words}
                      onApplyScriptToEditor={handleApplyScriptToEditor}
                    />
                  </Suspense>
                )}
              </div>
            )}
          </div>
        )}

        {/* PAGE 2: /styles (CAPTION STYLES GALLERY) */}
        {currentRoute === 'styles' && (
          <Suspense fallback={<LoadingFallback />}>
            <StylesGalleryPage
              onSelectAndOpenStudio={(style) => {
                setCurrentStyle(style);
                setEditorSidebarTab('styles');
                setActiveTab('editor');
                handleNavigate('studio');
                confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
              }}
              onNavigate={handleNavigate}
            />
          </Suspense>
        )}

        {/* PAGE 3: /features (YOUTUBE STUDIO & AI TOOLS SUITE) */}
        {currentRoute === 'features' && (
          <Suspense fallback={<LoadingFallback />}>
            <FeaturesPage
              onOpenYouTubeStudio={() => {
                setActiveTab('youtube');
                handleNavigate('studio');
              }}
              onNavigate={handleNavigate}
            />
          </Suspense>
        )}

        {/* PAGE 4: /pricing (PRICING & LOCAL BUSINESS) */}
        {currentRoute === 'pricing' && (
          <Suspense fallback={<LoadingFallback />}>
            <PricingPage
              onSelectPlanAndStart={(_planName) => {
                handleNavigate('studio');
                confetti({ particleCount: 100, spread: 60, origin: { y: 0.6 } });
              }}
              onNavigate={handleNavigate}
            />
          </Suspense>
        )}
      </main>

      {/* Production-Grade Global Accessible Footer with Canonical Domain & Schema Links */}
      <footer className="border-t border-white/10 bg-[#08090C] py-10 px-4 md:px-8 mt-12 text-xs text-white/50">
        <div className="max-w-[1600px] 2xl:max-w-[1800px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-md bg-amber-500 flex items-center justify-center text-black font-black text-xs">
                ✨
              </div>
              <span className="font-extrabold text-sm text-white">BrownieAI Studio</span>
            </div>
            <p className="text-white/40 leading-relaxed">
              High-craft AI short-form video &amp; interactive caption studio. WebGPU local processing, zero cloud queues, and production-ready exports.
            </p>
            <div className="text-[11px] text-amber-400 font-mono">
              Official: <a href="https://brownieai.studio" className="hover:underline">https://brownieai.studio</a>
            </div>
          </div>

          <div className="space-y-2">
            <span className="font-bold text-white text-xs block uppercase tracking-wider">Pages &amp; Slugs</span>
            <ul className="space-y-1.5 list-none p-0 m-0">
              <li>
                <button onClick={() => handleNavigate('studio')} className="hover:text-amber-400 transition-colors">
                  Studio Workspace (/)
                </button>
              </li>
              <li>
                <button onClick={() => handleNavigate('styles')} className="hover:text-amber-400 transition-colors">
                  Caption Styles &amp; Presets (/styles)
                </button>
              </li>
              <li>
                <button onClick={() => handleNavigate('features')} className="hover:text-amber-400 transition-colors">
                  YouTube Suite &amp; Tools (/features)
                </button>
              </li>
              <li>
                <button onClick={() => handleNavigate('pricing')} className="hover:text-amber-400 transition-colors">
                  Pricing &amp; Business (/pricing)
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <span className="font-bold text-white text-xs block uppercase tracking-wider">Corporate &amp; Local Business</span>
            <div className="text-white/40 space-y-1 leading-relaxed">
              <p className="text-white font-medium">BrownieAI Creative Technologies LLC</p>
              <p>548 Market St, Suite 3410, San Francisco, CA 94104</p>
              <p>Phone: +1 (415) 890-5520</p>
              <p>Email: contact@brownieai.studio</p>
              <p>Mon–Fri: 9:00 AM – 6:00 PM PST</p>
            </div>
          </div>

          <div className="space-y-2">
            <span className="font-bold text-white text-xs block uppercase tracking-wider">Engineered Privacy</span>
            <p className="text-white/40 leading-relaxed">
              All audio analysis, Whisper model inferencing, and video rendering occur locally in your client environment. Zero footage upload to third parties.
            </p>
            <div className="pt-2 text-[11px] text-white/30">
              © {new Date().getFullYear()} BrownieAI Creative Technologies LLC. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      {/* Burned-in Video Export Progress & Complete Modal */}
      <ExportProgressModal
        isOpen={exportModalState.isOpen}
        status={exportModalState.status}
        progress={exportModalState.progress}
        fileName={exportModalState.fileName}
        downloadUrl={exportModalState.downloadUrl}
        errorMessage={exportModalState.errorMessage}
        onClose={handleCloseExportModal}
        onCancel={handleCancelExport}
        onDownloadAgain={handleDownloadAgain}
      />
    </div>
  );
};
