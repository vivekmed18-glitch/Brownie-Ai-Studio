import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  findMatches,
  replaceWordMatches
} from '../src/services/transcriptSearch';
import { Word } from '../src/types/studio';

describe('Feature: Transcript Find & Replace Engine', () => {
  const sampleWords: Word[] = [
    { id: '1', word: 'Welcome', start: 0.0, end: 0.5 },
    { id: '2', word: 'to', start: 0.5, end: 0.7 },
    { id: '3', word: 'BrownieAI', start: 0.7, end: 1.2, isCustomEmphasis: true },
    { id: '4', word: 'studio.', start: 1.2, end: 1.8 },
    { id: '5', word: 'brownieai', start: 1.8, end: 2.3 }
  ];

  it('should find matches case-insensitively by default', () => {
    const matches = findMatches(sampleWords, 'brownieai');
    assert.deepEqual(matches, ['3', '5']);
  });

  it('should find matches case-sensitively when matchCase is true', () => {
    const matches = findMatches(sampleWords, 'BrownieAI', { matchCase: true });
    assert.deepEqual(matches, ['3']);
  });

  it('should replace matches while preserving timing and formatting metadata', () => {
    const result = replaceWordMatches(sampleWords, 'BrownieAI', 'SuperAI', { matchCase: false });

    assert.equal(result.replacedCount, 2);
    assert.equal(result.updatedWords[2].word, 'SuperAI');
    assert.equal(result.updatedWords[2].start, 0.7);
    assert.equal(result.updatedWords[2].end, 1.2);
    assert.equal(result.updatedWords[2].isCustomEmphasis, true);
    assert.equal(result.updatedWords[4].word, 'SuperAI');
  });

  it('should preserve surrounding punctuation when replacing substrings', () => {
    const result = replaceWordMatches(sampleWords, 'studio', 'workspace');
    assert.equal(result.replacedCount, 1);
    assert.equal(result.updatedWords[3].word, 'workspace.');
  });

  it('should return original list if search term is empty or not found', () => {
    const result = replaceWordMatches(sampleWords, 'nonexistent', 'replacement');
    assert.equal(result.replacedCount, 0);
    assert.deepEqual(result.updatedWords, sampleWords);
  });
});
