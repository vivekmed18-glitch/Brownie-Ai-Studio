import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { cleanFillerWords, enhanceScriptHooks } from '../src/services/scriptCleaner.ts';
import { Word } from '../src/types/studio.ts';

describe('Transcript Script Cleaner & Hook Enhancer', () => {
  const wordsWithFillers: Word[] = [
    { id: '1', word: 'Um,', start: 0.0, end: 0.4 },
    { id: '2', word: 'basically', start: 0.5, end: 1.0 },
    { id: '3', word: 'this', start: 1.1, end: 1.4 },
    { id: '4', word: 'is', start: 1.5, end: 1.7 },
    { id: '5', word: 'like,', start: 1.8, end: 2.1 },
    { id: '6', word: 'insane', start: 2.2, end: 2.7 }
  ];

  describe('cleanFillerWords()', () => {
    it('should remove filler words ("um", "basically", "like") and count them', () => {
      const result = cleanFillerWords(wordsWithFillers);
      assert.equal(result.removedCount, 3);
      assert.equal(result.cleanedWords.length, 3);

      const remainingWords = result.cleanedWords.map(w => w.word);
      assert.deepEqual(remainingWords, ['this', 'is', 'insane']);
    });

    it('should recalculate contiguous timestamps without gaps', () => {
      const result = cleanFillerWords(wordsWithFillers);
      const cleaned = result.cleanedWords;

      assert.equal(cleaned[0].start, 1.1); // first preserved word start
      assert.ok(cleaned[1].start >= cleaned[0].end);
      assert.ok(cleaned[2].start >= cleaned[1].end);
    });

    it('should return empty result when given an empty list', () => {
      assert.deepEqual(cleanFillerWords([]), { cleanedWords: [], removedCount: 0 });
    });
  });

  describe('enhanceScriptHooks()', () => {
    it('should inject fire emoji to opening word and emphasize first 3 words', () => {
      const words: Word[] = [
        { id: '1', word: 'Stop', start: 0, end: 0.5 },
        { id: '2', word: 'scrolling', start: 0.6, end: 1.1 },
        { id: '3', word: 'right', start: 1.2, end: 1.5 },
        { id: '4', word: 'now', start: 1.6, end: 2.0 }
      ];

      const enhanced = enhanceScriptHooks(words);
      assert.equal(enhanced[0].word, '🔥 STOP');
      assert.equal(enhanced[0].isCustomEmphasis, true);
      assert.equal(enhanced[1].isCustomEmphasis, true);
      assert.equal(enhanced[2].isCustomEmphasis, true);
      assert.equal(enhanced[3].isCustomEmphasis, undefined);
    });
  });
});
