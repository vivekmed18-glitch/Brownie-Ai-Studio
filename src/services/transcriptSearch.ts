import { Word } from '../types/studio';

export interface SearchOptions {
  matchCase?: boolean;
}

/**
 * Finds all word IDs that contain the given search query
 */
export function findMatches(
  words: Word[],
  searchQuery: string,
  options: SearchOptions = {}
): string[] {
  const query = searchQuery.trim();
  if (!query) return [];

  const { matchCase = false } = options;

  return words
    .filter(w => {
      const target = matchCase ? w.word : w.word.toLowerCase();
      const search = matchCase ? query : query.toLowerCase();
      return target.includes(search);
    })
    .map(w => w.id);
}

/**
 * Replaces all occurrences of a search term within the transcript words,
 * preserving timing, custom highlights, emphasis, and surrounding punctuation.
 */
export function replaceWordMatches(
  words: Word[],
  searchTerm: string,
  replacement: string,
  options: SearchOptions = {}
): { updatedWords: Word[]; replacedCount: number } {
  const query = searchTerm.trim();
  if (!query) return { updatedWords: words, replacedCount: 0 };

  const { matchCase = false } = options;
  const flags = matchCase ? 'g' : 'gi';
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escapedQuery, flags);

  let replacedCount = 0;

  const updatedWords = words.map(w => {
    if (regex.test(w.word)) {
      regex.lastIndex = 0;
      const newWordText = w.word.replace(regex, replacement);
      replacedCount++;
      return {
        ...w,
        word: newWordText
      };
    }
    return w;
  });

  return {
    updatedWords,
    replacedCount
  };
}

export interface SentenceSegment {
  id: string;
  start: number;
  end: number;
  words: Word[];
}

/**
 * Groups words into natural flowing readable sentences/paragraphs (Descript / CapCut style)
 * based on punctuation boundaries, inter-word pause length (>0.55s), or line length.
 */
export function groupWordsIntoSentences(words: Word[]): SentenceSegment[] {
  if (!words || words.length === 0) return [];

  const sentences: SentenceSegment[] = [];
  let currentWords: Word[] = [];
  let currentStart = words[0].start;

  words.forEach((w, index) => {
    currentWords.push(w);

    const isPunctuationBreak = /[.!?]$/.test(w.word.trim());
    const nextWord = words[index + 1];
    const hasLongPause = nextWord ? nextWord.start - w.end > 0.55 : true;
    const isLengthThreshold = currentWords.length >= 14;

    if (isPunctuationBreak || hasLongPause || isLengthThreshold || index === words.length - 1) {
      sentences.push({
        id: `sent_${sentences.length}_${currentStart}`,
        start: currentStart,
        end: w.end,
        words: [...currentWords]
      });
      currentWords = [];
      if (nextWord) {
        currentStart = nextWord.start;
      }
    }
  });

  return sentences;
}
