import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { detectViralHookClips, formatHookTime } from '../src/services/hookDetector.ts';
import { Word } from '../src/types/studio.ts';

describe('AI Viral Hook Detector', () => {
  describe('formatHookTime()', () => {
    it('should format seconds into MM:SS format for short durations', () => {
      assert.equal(formatHookTime(0), '0:00');
      assert.equal(formatHookTime(15), '0:15');
      assert.equal(formatHookTime(65), '1:05');
      assert.equal(formatHookTime(125), '2:05');
    });

    it('should format long durations (>1 hour) into HH:MM:SS format', () => {
      assert.equal(formatHookTime(3600), '1:00:00');
      assert.equal(formatHookTime(3665), '1:01:05');
    });

    it('should handle edge cases like NaN or negative numbers', () => {
      assert.equal(formatHookTime(-5), '0:00');
      assert.equal(formatHookTime(NaN), '0:00');
    });
  });

  describe('detectViralHookClips() with 40-minute long-form video', () => {
    it('should generate 7 to 10 evenly distributed candidate hooks when words are not pre-loaded', () => {
      const fortyMinutesSeconds = 40 * 60; // 2400 seconds
      const hooks = detectViralHookClips([], fortyMinutesSeconds);

      assert.ok(hooks.length >= 7, `Expected at least 7 hooks, got ${hooks.length}`);
      assert.ok(hooks.length <= 10, `Expected at most 10 hooks, got ${hooks.length}`);

      // First hook should be in the opening 0s - 30s
      assert.equal(hooks[0].start, 0);
      assert.ok(hooks[0].end <= 35);

      // Last hook should be near the end of the 40-minute video (e.g. > 35 mins / 2100s)
      const lastHook = hooks[hooks.length - 1];
      assert.ok(lastHook.start > 2000, `Last hook starts at ${lastHook.start}s, expected > 2000s`);
      assert.ok(lastHook.end <= fortyMinutesSeconds);

      // Verify all hooks have positive duration and score > 80
      for (const h of hooks) {
        assert.ok(h.duration > 0);
        assert.ok(h.score >= 80);
        assert.ok(h.title.length > 0);
      }
    });

    it('should accurately score speech with high-engagement keywords and question marks', () => {
      const sampleScriptWords: Word[] = [
        { id: '1', word: 'Why', start: 0.0, end: 0.3 },
        { id: '2', word: 'is', start: 0.3, end: 0.5 },
        { id: '3', word: 'this', start: 0.5, end: 0.7 },
        { id: '4', word: 'secret', start: 0.7, end: 1.1 },
        { id: '5', word: 'AI', start: 1.1, end: 1.4 },
        { id: '6', word: 'making', start: 1.4, end: 1.8 },
        { id: '7', word: 'millions', start: 1.8, end: 2.3 },
        { id: '8', word: 'in', start: 2.3, end: 2.5 },
        { id: '9', word: 'profit?', start: 2.5, end: 3.1 },
        { id: '10', word: 'Nobody', start: 3.1, end: 3.5 },
        { id: '11', word: 'can', start: 3.5, end: 3.7 },
        { id: '12', word: 'believe', start: 3.7, end: 4.1 },
        { id: '13', word: 'the', start: 4.1, end: 4.3 },
        { id: '14', word: 'results.', start: 4.3, end: 12.5 }
      ];

      const clips = detectViralHookClips(sampleScriptWords, 30);
      assert.ok(clips.length > 0);
      const topClip = clips[0];

      // Contains "why", "secret", "millions", "profit?", "nobody"
      assert.ok(topClip.score >= 90, `Expected score >= 90, got ${topClip.score}`);
      assert.ok(topClip.reason.includes('power keywords'));
    });
  });
});
