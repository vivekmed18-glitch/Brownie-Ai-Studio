import { Word } from '../types/studio';

export interface SilentPause {
  id: string;
  start: number;
  end: number;
  duration: number;
  prevWord: string;
  nextWord: string;
  index: number;
}

export interface RemoveSilenceResult {
  newWords: Word[];
  totalTimeSaved: number;
  pausesRemovedCount: number;
}

/**
 * Detects silent gaps between spoken words exceeding a threshold (default 0.6 seconds).
 * Pauses > 0.6s in short-form video cause massive viewer drop-off.
 */
export function detectSilentPauses(words: Word[], thresholdSec: number = 0.6): SilentPause[] {
  if (!words || words.length < 2) return [];

  const pauses: SilentPause[] = [];

  for (let i = 0; i < words.length - 1; i++) {
    const currentWord = words[i];
    const nextWord = words[i + 1];

    const gap = nextWord.start - currentWord.end;
    if (gap >= thresholdSec) {
      pauses.push({
        id: `pause_${i}_${currentWord.id}`,
        start: parseFloat(currentWord.end.toFixed(2)),
        end: parseFloat(nextWord.start.toFixed(2)),
        duration: parseFloat(gap.toFixed(2)),
        prevWord: currentWord.word,
        nextWord: nextWord.word,
        index: i
      });
    }
  }

  return pauses;
}

/**
 * Compresses word timestamps by removing dead-air gaps and replacing them with
 * a tight, natural conversational pacing gap (default 0.12s).
 */
export function removeSilentPauses(
  words: Word[],
  pauseIdsToRemove?: Set<string>,
  targetGapSec: number = 0.12
): RemoveSilenceResult {
  if (!words || words.length === 0) {
    return { newWords: [], totalTimeSaved: 0, pausesRemovedCount: 0 };
  }

  const allPauses = detectSilentPauses(words, 0.5);
  const activePauses = pauseIdsToRemove 
    ? allPauses.filter(p => pauseIdsToRemove.has(p.id))
    : allPauses;

  if (activePauses.length === 0) {
    return { newWords: [...words], totalTimeSaved: 0, pausesRemovedCount: 0 };
  }

  // Create lookup for pauses
  const pauseMap = new Map<number, SilentPause>();
  activePauses.forEach(p => pauseMap.set(p.index, p));

  let cumulativeOffset = 0;
  let totalSaved = 0;
  let removedCount = 0;

  const newWords: Word[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const wordDuration = w.end - w.start;

    const shiftedStart = Math.max(0, w.start - cumulativeOffset);
    const shiftedEnd = shiftedStart + wordDuration;

    newWords.push({
      ...w,
      start: parseFloat(shiftedStart.toFixed(2)),
      end: parseFloat(shiftedEnd.toFixed(2))
    });

    // Check if there was a pause after this word
    if (pauseMap.has(i)) {
      const pause = pauseMap.get(i)!;
      const reduction = Math.max(0, pause.duration - targetGapSec);
      cumulativeOffset += reduction;
      totalSaved += reduction;
      removedCount++;
    }
  }

  return {
    newWords,
    totalTimeSaved: parseFloat(totalSaved.toFixed(2)),
    pausesRemovedCount: removedCount
  };
}

/**
 * Checks if currentTime falls within an active silent pause for live jump-cut skipping.
 * Returns the jump target timestamp, or null if within normal speech.
 */
export function getJumpCutTarget(currentTime: number, pauses: SilentPause[]): number | null {
  for (const p of pauses) {
    // Jump if current playhead enters the pause (buffer 0.05s after previous word)
    if (currentTime >= p.start + 0.05 && currentTime < p.end - 0.05) {
      return p.end;
    }
  }
  return null;
}
