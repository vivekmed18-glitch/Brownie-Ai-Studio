/**
 * History Manager & State Stack
 * Lightweight, zero-dependency undo/redo engine with project persistence.
 */

export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
  maxDepth: number;
}

export function createHistory<T>(initialState: T, maxDepth: number = 30): HistoryState<T> {
  return {
    past: [],
    present: initialState,
    future: [],
    maxDepth
  };
}

export function canUndo<T>(history: HistoryState<T>): boolean {
  return history.past.length > 0;
}

export function canRedo<T>(history: HistoryState<T>): boolean {
  return history.future.length > 0;
}

export function pushState<T>(history: HistoryState<T>, newState: T): HistoryState<T> {
  // If consecutive state is structurally identical, avoid duplicate entry
  if (JSON.stringify(history.present) === JSON.stringify(newState)) {
    return history;
  }

  const newPast = [...history.past, history.present];
  if (newPast.length > history.maxDepth) {
    newPast.shift(); // Remove oldest state to constrain memory
  }

  return {
    past: newPast,
    present: newState,
    future: [], // New action clears redo future
    maxDepth: history.maxDepth
  };
}

export function undo<T>(history: HistoryState<T>): { history: HistoryState<T>; state: T } {
  if (!canUndo(history)) {
    return { history, state: history.present };
  }

  const previous = history.past[history.past.length - 1];
  const newPast = history.past.slice(0, history.past.length - 1);
  const newFuture = [history.present, ...history.future];

  const updatedHistory: HistoryState<T> = {
    past: newPast,
    present: previous,
    future: newFuture,
    maxDepth: history.maxDepth
  };

  return { history: updatedHistory, state: previous };
}

export function redo<T>(history: HistoryState<T>): { history: HistoryState<T>; state: T } {
  if (!canRedo(history)) {
    return { history, state: history.present };
  }

  const next = history.future[0];
  const newFuture = history.future.slice(1);
  const newPast = [...history.past, history.present];

  const updatedHistory: HistoryState<T> = {
    past: newPast,
    present: next,
    future: newFuture,
    maxDepth: history.maxDepth
  };

  return { history: updatedHistory, state: next };
}

// LocalStorage Project Persistence Key
const PROJECT_STORAGE_KEY = 'brownie_ai_saved_project_v1';

export interface PersistentProjectData {
  words: any[];
  styleId?: string;
  trimRange?: { start: number; end: number };
  videoTitle?: string;
  savedAt: number;
}

export function saveProjectState(data: Omit<PersistentProjectData, 'savedAt'>): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    const payload: PersistentProjectData = {
      ...data,
      savedAt: Date.now()
    };
    window.localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch (err) {
    console.warn('Unable to persist project state to localStorage:', err);
    return false;
  }
}

export function loadProjectState(): PersistentProjectData | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(PROJECT_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as PersistentProjectData;
    if (!data || !Array.isArray(data.words)) {
      window.localStorage.removeItem(PROJECT_STORAGE_KEY);
      return null;
    }
    const allValid = data.words.every(w => 
      w && typeof w.word === 'string' && 
      typeof w.start === 'number' && !isNaN(w.start) &&
      typeof w.end === 'number' && !isNaN(w.end)
    );
    if (!allValid) {
      window.localStorage.removeItem(PROJECT_STORAGE_KEY);
      return null;
    }
    return data;
  } catch (err) {
    console.warn('Error reading persisted project state:', err);
    try { window.localStorage.removeItem(PROJECT_STORAGE_KEY); } catch (e) {}
    return null;
  }
}

export function clearProjectState(): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(PROJECT_STORAGE_KEY);
  }
}
