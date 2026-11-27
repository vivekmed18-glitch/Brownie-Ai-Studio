import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Word, CaptionStyle } from '../types/studio';
import { Edit2, Plus, Trash2, Sparkles, FileText, Check, Search, Layers, Mic, Eraser, Wand2, Globe, Replace, X, Play } from 'lucide-react';
import { voiceDictation } from '../services/voiceDictation';
import { cleanFillerWords, enhanceScriptHooks } from '../services/scriptCleaner';
import { SUPPORTED_LANGUAGES, translateWordList, SupportedLanguageCode } from '../services/translationService';
import { findMatches, replaceWordMatches, groupWordsIntoSentences } from '../services/transcriptSearch';

interface TranscriptEditorProps {
  words: Word[];
  currentTime: number;
  onTimeSeek: (time: number) => void;
  onUpdateWord: (id: string, newWord: string) => void;
  onDeleteWord: (id: string) => void;
  onToggleHighlight: (id: string) => void;
  onAddWord: () => void;
  onSetCustomTranscript?: (text: string) => void;
  onSetWords?: (words: Word[]) => void;
  currentStyle?: CaptionStyle;
  onOpenStylePicker?: () => void;
}

export const TranscriptEditor: React.FC<TranscriptEditorProps> = ({
  words,
  currentTime,
  onTimeSeek,
  onUpdateWord,
  onDeleteWord,
  onToggleHighlight,
  onAddWord,
  onSetCustomTranscript,
  onSetWords,
  currentStyle,
  onOpenStylePicker
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempText, setTempText] = useState<string>('');
  const [showPasteModal, setShowPasteModal] = useState<boolean>(false);
  const [pasteInput, setPasteInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showReplaceBar, setShowReplaceBar] = useState<boolean>(false);
  const [replaceQuery, setReplaceQuery] = useState<string>('');
  const [matchCase, setMatchCase] = useState<boolean>(false);
  const [replaceNotice, setReplaceNotice] = useState<string | null>(null);
  const [isDictating, setIsDictating] = useState<boolean>(false);
  const [cleanStatus, setCleanStatus] = useState<string | null>(null);
  const [dictationError, setDictationError] = useState<string | null>(null);
  const [showTranslateMenu, setShowTranslateMenu] = useState<boolean>(false);
  const activeWordRef = useRef<HTMLSpanElement>(null);

  const matchedWordIds = useMemo(() => {
    return findMatches(words, searchQuery, { matchCase });
  }, [words, searchQuery, matchCase]);

  const handleReplaceAll = () => {
    if (!searchQuery.trim() || !onSetWords) return;
    const { updatedWords, replacedCount } = replaceWordMatches(words, searchQuery, replaceQuery, { matchCase });
    onSetWords(updatedWords);
    setReplaceNotice(`Replaced ${replacedCount} match${replacedCount === 1 ? '' : 'es'}!`);
    setTimeout(() => setReplaceNotice(null), 3000);
  };

  const handleTranslate = (code: SupportedLanguageCode) => {
    if (onSetWords) {
      const translated = translateWordList(words, code);
      onSetWords(translated);
      setShowTranslateMenu(false);
      setCleanStatus(`Translated to ${code.toUpperCase()}!`);
      setTimeout(() => setCleanStatus(null), 2500);
    }
  };

  // Auto-scroll transcript container smoothly to keep the active word in view
  useEffect(() => {
    if (activeWordRef.current) {
      activeWordRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest'
      });
    }
  }, [currentTime]);

  const handleStartDictation = () => {
    if (isDictating) {
      voiceDictation.stopDictation();
      setIsDictating(false);
      return;
    }

    setIsDictating(true);
    voiceDictation.startDictation({
      onResult: (dictatedWords) => {
        if (onSetWords) onSetWords(dictatedWords);
      },
      onError: (err) => {
        console.warn('Voice dictation error:', err);
        setIsDictating(false);
      },
      onEnd: () => {
        setIsDictating(false);
      }
    });
  };

  const handleCleanFillers = () => {
    const { cleanedWords, removedCount } = cleanFillerWords(words);
    if (onSetWords) onSetWords(cleanedWords);
    setCleanStatus(`Removed ${removedCount} filler words!`);
    setTimeout(() => setCleanStatus(null), 3000);
  };

  const handleEnhanceHooks = () => {
    const enhanced = enhanceScriptHooks(words);
    if (onSetWords) onSetWords(enhanced);
  };

  const handleStartEdit = (wordObj: Word) => {
    setEditingId(wordObj.id);
    setTempText(wordObj.word);
  };

  const handleSaveEdit = (id: string) => {
    if (tempText.trim()) {
      onUpdateWord(id, tempText.trim());
    }
    setEditingId(null);
  };

  const handleApplyPastedTranscript = () => {
    if (pasteInput.trim() && onSetCustomTranscript) {
      onSetCustomTranscript(pasteInput.trim());
      setShowPasteModal(false);
      setPasteInput('');
    }
  };

  const filteredWords = words.filter(w => 
    w.word.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  const sentenceBlocks = useMemo(() => {
    return groupWordsIntoSentences(filteredWords);
  }, [filteredWords]);

  const formatSentenceTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    const ms = Math.floor((sec % 1) * 10);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 shadow-xl text-[var(--text-primary)]">
      {/* Header & Quick Action Buttons */}
      <div className="flex flex-wrap items-center justify-between border-b border-[var(--border-subtle)] pb-3 mb-3 gap-2">
        <div>
          <h3 className="font-bold text-[var(--text-primary)] text-sm flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent-color)]" /> Interactive Transcript Editor
            <span className="text-[10px] font-mono text-[var(--btn-text)] bg-[var(--accent-color)] font-bold px-2 py-0.5 rounded-full shadow-sm">
              {words.length} words
            </span>
          </h3>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Click any word to seek playback or edit script text
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* AI Tools Group */}
          <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg p-1">
            <button
              onClick={handleStartDictation}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-all ${
                isDictating
                  ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse font-bold'
                  : 'hover:bg-white/10 text-white/70 border border-transparent'
              }`}
              title="Speak your voice into microphone to generate script text"
            >
              <Mic className={`h-3.5 w-3.5 ${isDictating ? 'text-red-400' : 'text-brownie-400'}`} />
              {isDictating ? 'Stop' : 'Dictate'}
            </button>

            <button
              onClick={handleCleanFillers}
              className="flex items-center gap-1 hover:bg-white/10 text-white/70 text-xs font-semibold px-2 py-1 rounded-md transition-colors border border-transparent"
              title="Clean 'um', 'uh', 'like' filler words"
            >
              <Eraser className="h-3.5 w-3.5 text-amber-400" />
              {cleanStatus ? <span className="text-green-400">{cleanStatus}</span> : 'Clean'}
            </button>

            <button
              onClick={handleEnhanceHooks}
              className="flex items-center gap-1 hover:bg-white/10 text-white/70 hover:text-brownie-400 text-xs font-semibold px-2 py-1 rounded-md transition-all border border-transparent"
              title="Auto-format viral opening hook text"
            >
              <Wand2 className="h-3.5 w-3.5 text-amber-300" /> Hook
            </button>

            {/* 1-Click Multi-Language Translation Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowTranslateMenu(!showTranslateMenu)}
                className="flex items-center gap-1 hover:bg-white/10 text-white/70 hover:text-brownie-400 text-xs font-semibold px-2 py-1 rounded-md transition-all border border-transparent"
                title="1-Click translate captions while preserving word timings"
              >
                <Globe className="h-3.5 w-3.5 text-blue-400" /> Translate
              </button>

              {showTranslateMenu && (
                <div className="absolute right-0 top-full mt-1.5 z-50 bg-[#121419] border border-white/10 rounded-xl p-1.5 shadow-2xl min-w-[170px] space-y-0.5 animate-in fade-in duration-150">
                  <div className="text-[10px] font-mono font-bold text-white/40 px-2.5 py-1 uppercase tracking-wider border-b border-white/5">
                    Select Target Language
                  </div>
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleTranslate(lang.code)}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-left rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <span>{lang.flag}</span>
                      <span className="font-medium">{lang.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Manual Tools Group */}
          <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg p-1">
            <button
              onClick={() => setShowPasteModal(true)}
              className="flex items-center gap-1 bg-brownie-500/15 hover:bg-brownie-500/30 text-brownie-400 text-xs font-semibold px-2 py-1 rounded-md transition-colors border border-transparent"
              title="Paste custom video transcript"
            >
              <FileText className="h-3.5 w-3.5" /> Paste
            </button>

            <button
              onClick={onAddWord}
              className="flex items-center gap-1 hover:bg-white/10 text-white/70 text-xs font-medium px-2 py-1 rounded-md transition-colors border border-transparent"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
        </div>
      </div>

      {/* Active Style Preset Top Banner */}
      {currentStyle && (
        <div className="flex items-center justify-between bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 mb-3 text-xs">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="h-2 w-2 rounded-full bg-brownie-400 flex-shrink-0 animate-pulse" />
            <span className="text-white/60 text-[11px]">Active Style:</span>
            <span className="font-bold text-brownie-400 truncate">{currentStyle.name}</span>
          </div>
          {onOpenStylePicker && (
            <button
              onClick={onOpenStylePicker}
              className="text-[11px] text-brownie-400 font-semibold hover:underline flex-shrink-0 ml-2"
            >
              Change Style Preset →
            </button>
          )}
        </div>
      )}

      {/* Transcript Search & Replace Bar */}
      <div className="mb-3 space-y-1.5">
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find words in transcript..."
              className="w-full bg-[#0B0C0F] border border-white/10 rounded-lg pl-8 pr-16 py-1.5 text-xs text-white placeholder:text-white/40 outline-none focus:border-brownie-500/50"
            />
            {searchQuery && (
              <span className="absolute right-2 top-2 text-[10px] font-mono text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded">
                {matchedWordIds.length} match{matchedWordIds.length === 1 ? '' : 'es'}
              </span>
            )}
          </div>

          <button
            onClick={() => setShowReplaceBar(!showReplaceBar)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 border ${
              showReplaceBar
                ? 'bg-brownie-500/20 text-brownie-400 border-brownie-500/40 shadow-sm'
                : 'bg-white/5 hover:bg-white/10 text-white/70 border-white/10'
            }`}
            title="Toggle Find & Replace tools"
          >
            <Replace className="h-3.5 w-3.5" />
            <span>Replace</span>
          </button>
        </div>

        {/* Expandable Replace Drawer */}
        {showReplaceBar && (
          <div className="bg-[#0B0C0F] border border-white/10 rounded-lg p-2 space-y-2 animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={replaceQuery}
                onChange={(e) => setReplaceQuery(e.target.value)}
                placeholder="Replace with..."
                className="flex-1 bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-white/40 outline-none focus:border-brownie-500"
              />
              <button
                onClick={handleReplaceAll}
                disabled={!searchQuery.trim()}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                  searchQuery.trim()
                    ? 'bg-brownie-500 text-black hover:scale-102 cursor-pointer shadow-sm'
                    : 'bg-white/10 text-white/30 cursor-not-allowed'
                }`}
              >
                Replace All
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] text-white/50 px-1">
              <label className="flex items-center gap-1.5 cursor-pointer hover:text-white">
                <input
                  type="checkbox"
                  checked={matchCase}
                  onChange={(e) => setMatchCase(e.target.checked)}
                  className="rounded accent-brownie-500"
                />
                <span>Match Case (Aa)</span>
              </label>

              {replaceNotice && (
                <span className="text-emerald-400 font-semibold animate-pulse">{replaceNotice}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal for pasting custom transcript script */}
      {showPasteModal && (
        <div className="mb-3 p-3 bg-[#181B21] border border-brownie-500/40 rounded-xl space-y-2">
          <label className="text-xs font-bold text-white block">Paste Video Transcript Text:</label>
          <textarea
            rows={3}
            value={pasteInput}
            onChange={(e) => setPasteInput(e.target.value)}
            placeholder="Type or paste spoken words here..."
            className="w-full bg-black/60 border border-white/10 rounded-lg p-2 text-xs text-white outline-none focus:border-brownie-500"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => setShowPasteModal(false)}
              className="px-2 py-1 text-xs text-white/60 hover:text-white"
            >
              Cancel
            </button>
            <button
              onClick={handleApplyPastedTranscript}
              className="flex items-center gap-1 bg-brownie-500 text-black font-bold text-xs px-3 py-1 rounded-lg shadow"
            >
              <Check className="h-3.5 w-3.5" /> Apply Script
            </button>
          </div>
        </div>
      )}

      {/* Editorial Flowing Script Stream */}
      <div className="flex-1 overflow-y-auto pr-1 max-h-[380px] scrollbar-thin">
        {words.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center bg-[#0B0C0F] rounded-xl border border-dashed border-white/10 space-y-3">
            <Sparkles className="h-6 w-6 text-brownie-400" />
            <div>
              <p className="text-xs font-bold text-white">No transcript captions loaded</p>
              <p className="text-[11px] text-white/50 mt-1 max-w-xs leading-relaxed">
                Captions are generated from your video's audio track. Click the <strong>⚡ Auto-Generate Captions</strong> button below the video, or click <strong>Paste</strong> above to add your script!
              </p>
            </div>
          </div>
        ) : (
          sentenceBlocks.map((sentence) => (
            <div
              key={sentence.id}
              className="group/sentence relative p-3 rounded-xl bg-[#0B0C0F]/90 hover:bg-[#0E1015] border border-white/5 hover:border-white/10 transition-all shadow-sm"
            >
              {/* Sentence Header with Timestamp Seek Bar */}
              <div className="flex items-center justify-between text-[11px] font-mono text-white/40 mb-1.5 border-b border-white/[0.04] pb-1">
                <button
                  onClick={() => onTimeSeek(sentence.start)}
                  className="flex items-center gap-1.5 text-amber-400/80 hover:text-amber-300 font-semibold transition-colors cursor-pointer"
                  title="Click to play from this sentence"
                >
                  <Play className="h-2.5 w-2.5 fill-current" />
                  <span>{formatSentenceTime(sentence.start)} – {formatSentenceTime(sentence.end)}</span>
                </button>
                <span className="text-[10px] text-white/30">
                  {sentence.words.length} words
                </span>
              </div>

              {/* Natural Flowing Text Body */}
              <div className="font-sans text-sm leading-relaxed tracking-wide text-white/90">
                {sentence.words.map((w) => {
                  const isActive = currentTime >= w.start && currentTime <= w.end;
                  const isPast = currentTime > w.end;

                  if (editingId === w.id) {
                    return (
                      <input
                        key={w.id}
                        type="text"
                        autoFocus
                        value={tempText}
                        onChange={(e) => setTempText(e.target.value)}
                        onBlur={() => handleSaveEdit(w.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit(w.id);
                        }}
                        className="bg-brownie-500 text-black font-bold text-xs px-2 py-0.5 rounded outline-none w-20 inline-block align-middle my-0.5"
                      />
                    );
                  }

                  return (
                    <span
                      key={w.id}
                      ref={isActive ? activeWordRef : undefined}
                      onClick={() => onTimeSeek(w.start)}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        handleStartEdit(w);
                      }}
                      title={`[${w.start.toFixed(1)}s - ${w.end.toFixed(1)}s] Click to seek · Double-click to edit`}
                      className={`group relative inline-flex items-center cursor-pointer transition-all duration-150 px-1 py-0.5 mx-0.5 my-0.5 rounded-md select-none ${
                        isActive
                          ? 'bg-[var(--accent-color)] text-[var(--btn-text)] font-black ring-2 ring-[var(--accent-color)] shadow-md shadow-[var(--accent-glow)] scale-105'
                          : searchQuery && matchedWordIds.includes(w.id)
                          ? 'bg-[var(--accent-color)]/30 text-[var(--text-primary)] font-bold ring-1 ring-[var(--accent-color)]'
                          : w.isCustomEmphasis
                          ? 'text-[var(--accent-color)] font-semibold underline underline-offset-4 decoration-[var(--accent-color)] bg-[var(--accent-subtle)]'
                          : isPast
                          ? 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10'
                          : 'text-[var(--text-primary)] hover:text-[var(--text-primary)] hover:bg-white/10'
                      }`}
                    >
                      {w.word}
                      
                      {/* Subtle timestamp on hover */}
                      <span className="hidden group-hover:inline text-[9px] text-white/40 font-mono ml-1">
                        {w.start.toFixed(1)}s
                      </span>

                      {/* Lightweight Action controls on hover */}
                      <span className="hidden group-hover:inline-flex items-center gap-1.5 ml-1.5 pl-1.5 border-l border-white/15 text-[10px]">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleHighlight(w.id);
                          }}
                          className={`hover:text-amber-300 transition-colors ${
                            w.isCustomEmphasis ? 'text-amber-400' : 'text-white/40'
                          }`}
                          title={w.isCustomEmphasis ? "Remove emphasis" : "Highlight / Emphasize"}
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartEdit(w);
                          }}
                          className="text-white/50 hover:text-white transition-colors"
                          title="Edit word"
                        >
                          <Edit2 className="h-2.5 w-2.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteWord(w.id);
                          }}
                          className="text-red-400/60 hover:text-red-400 transition-colors"
                          title="Delete word"
                        >
                          <Trash2 className="h-2.5 w-2.5" />
                        </button>
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
