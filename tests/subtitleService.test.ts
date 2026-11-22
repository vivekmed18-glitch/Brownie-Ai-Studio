import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatSrtTimestamp, parseSubtitleContent, generateSrtContent } from '../src/services/subtitleService.ts';
import { Word } from '../src/types/studio.ts';

describe('Subtitle Service (SRT / ASS)', () => {
  describe('formatSrtTimestamp()', () => {
    it('should format seconds into HH:MM:SS,mmm with millisecond padding', () => {
      assert.equal(formatSrtTimestamp(0), '00:00:00,000');
      assert.equal(formatSrtTimestamp(1.5), '00:00:01,500');
      assert.equal(formatSrtTimestamp(65.125), '00:01:05,125');
      assert.equal(formatSrtTimestamp(3661.05), '01:01:01,050');
    });
  });

  describe('generateSrtContent()', () => {
    it('should generate valid numbered SRT blocks with timestamps and words', () => {
      const words: Word[] = [
        { id: '1', word: 'Hello', start: 1.0, end: 1.5 },
        { id: '2', word: 'World', start: 1.5, end: 2.0 }
      ];

      const srt = generateSrtContent(words);
      assert.ok(srt.includes('1\n00:00:01,000 --> 00:00:01,500\nHello\n\n'));
      assert.ok(srt.includes('2\n00:00:01,500 --> 00:00:02,000\nWorld\n\n'));
    });
  });

  describe('parseSubtitleContent()', () => {
    it('should parse standard SRT formatted text into Word[] array', () => {
      const srtText = `
1
00:00:01,000 --> 00:00:03,000
Viral video captions
      `.trim();

      const words = parseSubtitleContent(srtText);
      assert.equal(words.length, 3);
      assert.equal(words[0].word, 'Viral');
      assert.equal(words[1].word, 'video');
      assert.equal(words[2].word, 'captions');

      assert.equal(words[0].start, 1.0);
      assert.equal(words[2].end, 3.0);
    });

    it('should parse ASS formatted dialogue lines into Word[] array', () => {
      const assText = `
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:02.00,0:00:04.00,Default,,0,0,0,,High converting hooks
      `.trim();

      const words = parseSubtitleContent(assText);
      assert.equal(words.length, 3);
      assert.equal(words[0].word, 'High');
      assert.equal(words[1].word, 'converting');
      assert.equal(words[2].word, 'hooks');
      assert.equal(words[0].start, 2.0);
      assert.equal(words[2].end, 4.0);
    });
  });
});
