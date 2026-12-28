import { useState, useEffect } from 'react';
import type { ScoredMovie } from '@/types';

const STORAGE_KEY = 'film-jousting:pinned';

const loadPins = (): ScoredMovie[] => {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const usePinnedMovies = () => {
  const [pinnedMovies, setPinnedMovies] = useState<ScoredMovie[]>(loadPins);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pinnedMovies));
  }, [pinnedMovies]);

  // By id: the same film from a later search is a different object.
  const isPinned = (id: number) => pinnedMovies.some(m => m.id === id);

  const togglePin = (movie: ScoredMovie) =>
    setPinnedMovies(prev =>
      prev.some(m => m.id === movie.id) ? prev.filter(m => m.id !== movie.id) : [...prev, movie]);

  const clearPins = () => setPinnedMovies([]);

  return { pinnedMovies, isPinned, togglePin, clearPins };
};
