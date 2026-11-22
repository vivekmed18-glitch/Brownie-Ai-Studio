import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createHistory,
  pushState,
  undo,
  redo,
  canUndo,
  canRedo
} from '../src/services/historyManager';
import { Word } from '../src/types/studio';

describe('Feature: History Manager & Undo/Redo Engine', () => {
  const initialWords: Word[] = [
    { id: '1', word: 'Hello', start: 0, end: 0.5 },
    { id: '2', word: 'World', start: 0.6, end: 1.0 }
  ];

  it('should initialize with initial state and empty past/future', () => {
    const history = createHistory(initialWords);
    assert.deepEqual(history.present, initialWords);
    assert.equal(history.past.length, 0);
    assert.equal(history.future.length, 0);
    assert.equal(canUndo(history), false);
    assert.equal(canRedo(history), false);
  });

  it('should push a new state to past and clear future', () => {
    let history = createHistory(initialWords);
    const updatedWords: Word[] = [
      { id: '1', word: 'Hello', start: 0, end: 0.5 },
      { id: '2', word: 'Creator', start: 0.6, end: 1.0 }
    ];

    history = pushState(history, updatedWords);
    assert.deepEqual(history.present, updatedWords);
    assert.equal(history.past.length, 1);
    assert.deepEqual(history.past[0], initialWords);
    assert.equal(history.future.length, 0);
    assert.equal(canUndo(history), true);
    assert.equal(canRedo(history), false);
  });

  it('should not push identical consecutive state', () => {
    let history = createHistory(initialWords);
    history = pushState(history, initialWords);
    assert.equal(history.past.length, 0);
  });

  it('should undo to previous state and populate future', () => {
    let history = createHistory(initialWords);
    const state2: Word[] = [{ id: '1', word: 'Changed', start: 0, end: 0.5 }];
    history = pushState(history, state2);

    const { history: undoneHistory, state } = undo(history);
    assert.deepEqual(state, initialWords);
    assert.deepEqual(undoneHistory.present, initialWords);
    assert.equal(undoneHistory.past.length, 0);
    assert.equal(undoneHistory.future.length, 1);
    assert.deepEqual(undoneHistory.future[0], state2);
    assert.equal(canUndo(undoneHistory), false);
    assert.equal(canRedo(undoneHistory), true);
  });

  it('should redo undone state and restore present', () => {
    let history = createHistory(initialWords);
    const state2: Word[] = [{ id: '1', word: 'Second', start: 0, end: 0.5 }];
    history = pushState(history, state2);

    const afterUndo = undo(history);
    const afterRedo = redo(afterUndo.history);

    assert.deepEqual(afterRedo.state, state2);
    assert.deepEqual(afterRedo.history.present, state2);
    assert.equal(canUndo(afterRedo.history), true);
    assert.equal(canRedo(afterRedo.history), false);
  });

  it('should respect maxDepth limit to prevent unbounded memory growth', () => {
    let history = createHistory([{ id: '0', word: '0', start: 0, end: 1 }], 3); // max 3 past items

    for (let i = 1; i <= 5; i++) {
      history = pushState(history, [{ id: `${i}`, word: `${i}`, start: i, end: i + 1 }]);
    }

    assert.equal(history.past.length, 3);
  });
});
