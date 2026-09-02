import { useState } from "react";

const STORAGE_KEY = "recentSearches";
const MAX_RECENT = 30;

const readStored = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// Backed by localStorage (no "popular searches" API exists) so the search dropdown can show
// the user's own search history, YouTube-style, once they've searched enough to have any.
export const useRecentSearches = () => {
  const [recent, setRecent] = useState<string[]>(readStored);

  const addSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setRecent((prev) => {
      const next = [trimmed, ...prev.filter((q) => q.toLowerCase() !== trimmed.toLowerCase())].slice(0, MAX_RECENT);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  return { recent, addSearch };
};
