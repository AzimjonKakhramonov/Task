import { useMemo, useState } from "react";

const STORAGE_KEY = "recentlyViewed";
const MAX_STORED = 50;

const readStored = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
};

// Backed by localStorage — tracks which dataset detail pages this visitor has opened, so
// dataset cards everywhere can show a small "already viewed" marker. No dedicated list UI:
// a full history view belongs in a user profile (not built yet), so this stays a lightweight
// per-card indicator instead.
export const useRecentlyViewed = () => {
  const [ids, setIds] = useState<string[]>(readStored);

  const addView = (structId: string) => {
    setIds((prev) => {
      if (prev.includes(structId)) return prev;
      const next = [structId, ...prev].slice(0, MAX_STORED);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const viewedIds = useMemo(() => new Set(ids), [ids]);

  return { viewedIds, addView };
};
