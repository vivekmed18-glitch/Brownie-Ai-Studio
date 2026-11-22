import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { 
  translateWordList, 
  SUPPORTED_LANGUAGES, 
  SupportedLanguageCode 
} from '../src/services/translationService.ts';
import { Word } from '../src/types/studio.ts';

describe('P2: 1-Click Multi-Language Translation Engine', () => {
  const sampleWords: Word[] = [
    { id: '1', word: 'Hello', start: 0.0, end: 0.5 },
    { id: '2', word: 'world', start: 0.6, end: 1.0 },
    { id: '3', word: 'this', start: 1.1, end: 1.4 },
    { id: '4', word: 'secret', start: 1.5, end: 2.0 }
  ];

  it('should support major creator languages (ES, FR, DE, HI, JA, PT)', () => {
    const codes = SUPPORTED_LANGUAGES.map(l => l.code);
    assert.ok(codes.includes('es'));
    assert.ok(codes.includes('fr'));
    assert.ok(codes.includes('de'));
    assert.ok(codes.includes('hi'));
    assert.ok(codes.includes('ja'));
    assert.ok(codes.includes('pt'));
  });

  it('should translate into Spanish while preserving chronological start & end times', () => {
    const translated = translateWordList(sampleWords, 'es');
    assert.equal(translated.length, sampleWords.length);

    // Timing preservation check
    assert.equal(translated[0].start, sampleWords[0].start);
    assert.equal(translated[translated.length - 1].end, sampleWords[sampleWords.length - 1].end);

    // Vocabulary check
    const wordsText = translated.map(w => w.word.toLowerCase());
    assert.ok(wordsText.includes('hola') || wordsText.includes('mundo') || wordsText.includes('secreto'));
  });

  it('should translate into French while preserving duration boundaries', () => {
    const translated = translateWordList(sampleWords, 'fr');
    assert.equal(translated.length, sampleWords.length);
    assert.equal(translated[0].start, 0.0);
    assert.equal(translated[3].end, 2.0);
  });

  it('should gracefully handle empty or single-word transcripts', () => {
    assert.deepEqual(translateWordList([], 'es'), []);
    const single = [{ id: '1', word: 'money', start: 0, end: 0.5 }];
    const res = translateWordList(single, 'es');
    assert.equal(res.length, 1);
    assert.equal(res[0].word.toLowerCase(), 'dinero');
  });
});
