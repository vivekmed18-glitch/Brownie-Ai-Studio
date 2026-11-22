import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Word } from '../src/types/studio';
import { groupWordsIntoSentences } from '../src/services/transcriptSearch';

describe('Transcript Descript-Style Sentence Segmentation', () => {
  const sampleWords: Word[] = [
    { id: '1', word: 'During', start: 0.1, end: 0.4 },
    { id: '2', word: 'an', start: 0.4, end: 0.6 },
    { id: '3', word: 'internal', start: 0.6, end: 1.0 },
    { id: '4', word: 'cybertest.', start: 1.0, end: 1.5 },
    { id: '5', word: 'Models', start: 2.2, end: 2.6 },
    { id: '6', word: 'found', start: 2.6, end: 2.9 },
    { id: '7', word: 'a', start: 2.9, end: 3.1 },
    { id: '8', word: 'path', start: 3.1, end: 3.5 }
  ];

  it('should split words into natural sentences based on punctuation', () => {
    const sentences = groupWordsIntoSentences(sampleWords);
    assert.equal(sentences.length, 2);
    assert.equal(sentences[0].words.length, 4);
    assert.equal(sentences[0].start, 0.1);
    assert.equal(sentences[0].end, 1.5);

    assert.equal(sentences[1].words.length, 4);
    assert.equal(sentences[1].start, 2.2);
    assert.equal(sentences[1].end, 3.5);
  });

  it('should handle empty word arrays gracefully', () => {
    const sentences = groupWordsIntoSentences([]);
    assert.deepEqual(sentences, []);
  });
});
