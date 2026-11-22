import { Word } from '../types/studio';

// Set of filler words to clean automatically
const FILLER_WORDS = new Set([
  'um', 'uh', 'er', 'ah', 'like', 'you know', 'i mean', 'so', 'basically', 'actually', 'literally'
]);

export interface CleanResult {
  cleanedWords: Word[];
  removedCount: number;
}

/**
 * Removes filler words ("um", "uh", "like") from Word[] and recalculates timestamps
 */
export function cleanFillerWords(words: Word[]): CleanResult {
  if (!words || words.length === 0) {
    return { cleanedWords: [], removedCount: 0 };
  }

  let removedCount = 0;
  const filtered = words.filter(w => {
    const clean = w.word.toLowerCase().replace(/[^a-z]/g, '');
    const isFiller = FILLER_WORDS.has(clean);
    if (isFiller) removedCount++;
    return !isFiller;
  });

  // Smooth out timestamp gaps after removing filler words
  if (filtered.length > 0 && removedCount > 0) {
    let currentStart = filtered[0].start;
    filtered.forEach((w, idx) => {
      const dur = w.end - w.start;
      w.start = parseFloat(currentStart.toFixed(2));
      w.end = parseFloat((currentStart + dur).toFixed(2));
      currentStart += dur + 0.05;
    });
  }

  return { cleanedWords: filtered, removedCount };
}

/**
 * Formats transcript into punchy viral short hooks
 */
export function enhanceScriptHooks(words: Word[]): Word[] {
  if (!words || words.length === 0) return words;

  return words.map((w, idx) => {
    let wordText = w.word;
    if (idx === 0) {
      wordText = `🔥 ${wordText.toUpperCase()}`;
    }
    return {
      ...w,
      word: wordText,
      isCustomEmphasis: idx < 3 ? true : w.isCustomEmphasis,
      highlightColor: idx < 3 ? '#FACC15' : w.highlightColor
    };
  });
}
