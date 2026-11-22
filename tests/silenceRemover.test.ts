import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { detectSilentPauses, removeSilentPauses, getJumpCutTarget } from '../src/services/silenceRemover.ts';
import { Word } from '../src/types/studio.ts';

describe('Silence & Dead-Air Remover ("Jump-Cut AI")', () => {
  const sampleWords: Word[] = [
    { id: 'w1', word: 'Stop', start: 0.0, end: 0.4 },
    { id: 'w2', word: 'keyframing', start: 0.5, end: 1.1 },    // gap = 0.1s (normal conversation)
    { id: 'w3', word: 'captions', start: 2.5, end: 3.1 },       // gap = 1.4s (AWKWARD PAUSE > 0.6s)
    { id: 'w4', word: 'forever', start: 3.2, end: 3.7 },        // gap = 0.1s (normal conversation)
    { id: 'w5', word: 'today', start: 4.8, end: 5.3 }           // gap = 1.1s (AWKWARD PAUSE > 0.6s)
  ];

  describe('detectSilentPauses()', () => {
    it('should detect pauses exceeding the 0.6s threshold', () => {
      const pauses = detectSilentPauses(sampleWords, 0.6);
      assert.equal(pauses.length, 2);

      // First pause
      assert.equal(pauses[0].prevWord, 'keyframing');
      assert.equal(pauses[0].nextWord, 'captions');
      assert.equal(pauses[0].start, 1.1);
      assert.equal(pauses[0].end, 2.5);
      assert.equal(pauses[0].duration, 1.4);

      // Second pause
      assert.equal(pauses[1].prevWord, 'forever');
      assert.equal(pauses[1].nextWord, 'today');
      assert.equal(pauses[1].start, 3.7);
      assert.equal(pauses[1].end, 4.8);
      assert.equal(pauses[1].duration, 1.1);
    });

    it('should ignore pauses below the threshold', () => {
      const tightWords: Word[] = [
        { id: 't1', word: 'Fast', start: 0.0, end: 0.3 },
        { id: 't2', word: 'paced', start: 0.4, end: 0.8 },
        { id: 't3', word: 'speech', start: 0.9, end: 1.3 }
      ];
      const pauses = detectSilentPauses(tightWords, 0.6);
      assert.equal(pauses.length, 0);
    });

    it('should handle empty or single-word transcripts gracefully', () => {
      assert.deepEqual(detectSilentPauses([], 0.6), []);
      assert.deepEqual(detectSilentPauses([{ id: '1', word: 'Hi', start: 0, end: 0.5 }], 0.6), []);
    });
  });

  describe('removeSilentPauses()', () => {
    it('should compress dead air to target gap (0.12s) and calculate time saved', () => {
      const result = removeSilentPauses(sampleWords, undefined, 0.12);

      assert.equal(result.pausesRemovedCount, 2);
      // Pause 1 was 1.4s, reduced to 0.12s -> saved 1.28s
      // Pause 2 was 1.1s, reduced to 0.12s -> saved 0.98s
      // Total saved: ~2.26s
      assert.ok(result.totalTimeSaved > 2.2);

      // Verify word durations are preserved
      assert.equal(result.newWords.length, sampleWords.length);
      for (let i = 0; i < sampleWords.length; i++) {
        const origDur = parseFloat((sampleWords[i].end - sampleWords[i].start).toFixed(2));
        const newDur = parseFloat((result.newWords[i].end - result.newWords[i].start).toFixed(2));
        assert.equal(newDur, origDur, `Duration for word "${sampleWords[i].word}" should not change`);
      }

      // Verify gap between w2 and w3 is now compressed to 0.12s
      const compressedGap = parseFloat((result.newWords[2].start - result.newWords[1].end).toFixed(2));
      assert.equal(compressedGap, 0.12);
    });

    it('should return identical copy if no pauses exist', () => {
      const cleanWords: Word[] = [
        { id: 'c1', word: 'One', start: 0, end: 0.4 },
        { id: 'c2', word: 'Two', start: 0.5, end: 0.9 }
      ];
      const result = removeSilentPauses(cleanWords, undefined, 0.12);
      assert.equal(result.pausesRemovedCount, 0);
      assert.equal(result.totalTimeSaved, 0);
      assert.equal(result.newWords.length, 2);
    });
  });

  describe('getJumpCutTarget()', () => {
    const pauses = detectSilentPauses(sampleWords, 0.6);

    it('should return jump destination if playhead enters a silent gap', () => {
      // Pause 1 is 1.1s to 2.5s. Playhead at 1.5s is inside the pause.
      const target = getJumpCutTarget(1.5, pauses);
      assert.equal(target, 2.5);
    });

    it('should return null if playhead is outside any pause or during active speech', () => {
      // 0.2s is in middle of "Stop" (0.0 to 0.4s)
      assert.equal(getJumpCutTarget(0.2, pauses), null);

      // 0.45s is within normal 0.1s gap
      assert.equal(getJumpCutTarget(0.45, pauses), null);

      // 3.4s is in middle of "forever" (3.2 to 3.7s)
      assert.equal(getJumpCutTarget(3.4, pauses), null);
    });
  });
});
