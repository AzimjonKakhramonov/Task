import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Fuse from "fuse.js";
import { FiClock, FiTrendingUp } from "react-icons/fi";
import { BiSearchAlt2 } from "react-icons/bi";
import { getDatasets, getPopularData } from "../../api/dataApi";
import { useLocalizedText } from "../../utils";
import { useRecentSearches } from "../../hooks/useRecentSearches";
import type { CardItem, LocalizedField } from "../../types/data";

// Dropdown capacity: 15 rows. With an empty query there's nothing to rank against, so history
// fills the slots first; once history runs out (or is empty, e.g. a first-time visitor) the same
// "Popular data" datasets shown on Home backfill the rest, so the dropdown is never just blank.
// This only applies to the default dataset-name lookup — pages with a custom fetchMatches search
// something other than datasets (organizations, offers...), where "popular datasets" wouldn't fit.
const TOTAL_SLOTS = 15;
// Fetch a wider net than we'll show so Fuse can re-rank for relevance (server-side text= is a
// plain substring match, not ranked) before we trim down to the slots actually available.
const API_FETCH_LIMIT = 25;

// threshold/ignoreLocation tuned so a prefix match (what YouTube's own suggestions favor) scores
// best while still tolerating a typo or the match sitting mid-string, not just at position 0.
const fuseOptions = { threshold: 0.4, ignoreLocation: true, includeScore: true };

interface SearchSuggestionsProps {
  open: boolean;
  query: string;
  onSelect: (value: string) => void;
  className?: string;
  // Where the "suggested" (magnifying-glass) half of the list comes from — defaults to dataset
  // names (the common case: Home, Result, dataset-listing pages). Pages searching something
  // else (organizations, offers...) pass their own candidate-name lookup instead; Fuse still
  // does the ranking here regardless of where the raw candidates came from.
  fetchMatches?: (query: string) => Promise<string[]>;
}

type SuggestionItem = { key: string; label: string; source: "recent" | "suggested" | "popular" };

// react-query returns `undefined` while a query is disabled/pending, and destructuring with
// `= []` would create a brand-new array reference on every single render in that case — reuse
// one stable empty array instead so `items` below doesn't spuriously recompute every render.
const EMPTY_MATCHES: string[] = [];
const EMPTY_CARD_ITEMS: CardItem[] = [];

const defaultFetchMatches = (getLocalizedText: (f: LocalizedField | null | undefined) => string) =>
  async (query: string): Promise<string[]> => {
    const res = await getDatasets({ text: query, limit: API_FETCH_LIMIT, offset: 0 });
    return res.data.map((item) => getLocalizedText(item.dataName)).filter((name): name is string => !!name);
  };

const SearchSuggestions = ({ open, query, onSelect, className = "", fetchMatches }: SearchSuggestionsProps) => {
  const { getLocalizedText } = useLocalizedText();
  const { recent } = useRecentSearches();
  const trimmed = query.trim();
  const [debounced, setDebounced] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(trimmed), 300);
    return () => clearTimeout(timer);
  }, [trimmed]);

  const fetchFn = fetchMatches ?? defaultFetchMatches(getLocalizedText);

  const { data: apiNames = EMPTY_MATCHES } = useQuery({
    queryKey: ["searchSuggestions", !!fetchMatches, debounced],
    queryFn: () => fetchFn(debounced),
    enabled: open && debounced !== "",
  });

  // Same data source as Home's "Popular data" card — reused here as the empty-query fallback.
  const { data: popularData = EMPTY_CARD_ITEMS } = useQuery({
    queryKey: ["popularSuggestions"],
    queryFn: getPopularData,
    enabled: open && trimmed === "" && !fetchMatches,
    staleTime: 5 * 60 * 1000,
  });
  const popularNames = useMemo(
    () => popularData.map((item) => getLocalizedText(item.dataName)).filter((name): name is string => !!name),
    [popularData, getLocalizedText]
  );

  const recentFuse = useMemo(() => new Fuse(recent, fuseOptions), [recent]);

  const items = useMemo<SuggestionItem[]>(() => {
    if (trimmed === "") {
      const recentItems = recent
        .slice(0, TOTAL_SLOTS)
        .map((label) => ({ key: `r-${label}`, label, source: "recent" as const }));
      if (recentItems.length >= TOTAL_SLOTS) return recentItems;

      const seen = new Set(recentItems.map((item) => item.label.toLowerCase()));
      const popularItems = popularNames
        .filter((name) => {
          const lower = name.toLowerCase();
          if (seen.has(lower)) return false;
          seen.add(lower);
          return true;
        })
        .slice(0, TOTAL_SLOTS - recentItems.length)
        .map((label) => ({ key: `p-${label}`, label, source: "popular" as const }));

      return [...recentItems, ...popularItems];
    }

    const recentMatches = recentFuse.search(trimmed).map((r) => r.item);
    const seen = new Set(recentMatches.map((r) => r.toLowerCase()));

    const apiFuse = new Fuse(apiNames, fuseOptions);
    const apiMatches = apiFuse
      .search(trimmed)
      .map((r) => r.item)
      .filter((name) => {
        const lower = name.toLowerCase();
        if (seen.has(lower)) return false;
        seen.add(lower);
        return true;
      });

    return [
      ...recentMatches.map((label) => ({ key: `r-${label}`, label, source: "recent" as const })),
      ...apiMatches.map((label) => ({ key: `a-${label}`, label, source: "suggested" as const })),
    ].slice(0, TOTAL_SLOTS);
  }, [trimmed, recent, recentFuse, apiNames, popularNames]);

  // The list reshuffles on every keystroke — a highlight left pointing at the old index would
  // land on a different (or missing) row than the one the user actually saw it on. Keyed off the
  // items' actual identities (not the `items` array reference) so a re-render that produces an
  // equal-but-new array — e.g. react-query settling — doesn't spuriously reset the highlight.
  const itemsKey = items.map((item) => item.key).join("|");
  useEffect(() => {
    setHighlightedIndex(-1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey]);

  // Arrow keys/Enter/Escape need to win over whatever onKeyDown each page's own input already
  // has (Enter usually triggers that page's own search) — listening on the capture phase means
  // this runs *before* the input's bubble-phase handler, so it can preventDefault+stopPropagation
  // and swallow the event only when a suggestion is actually highlighted; otherwise it's a no-op
  // and the input's normal Enter-to-search behavior fires untouched. This way none of the many
  // call sites need their own onKeyDown touched to get keyboard nav.
  useEffect(() => {
    if (!open || items.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev + 1) % items.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev - 1 + items.length) % items.length);
      } else if (e.key === "Enter") {
        if (highlightedIndex >= 0 && highlightedIndex < items.length) {
          e.preventDefault();
          e.stopPropagation();
          onSelect(items[highlightedIndex].label);
        }
      } else if (e.key === "Escape") {
        (document.activeElement as HTMLElement | null)?.blur();
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, [open, items, highlightedIndex, onSelect]);

  useEffect(() => {
    if (highlightedIndex < 0) return;
    itemRefs.current[highlightedIndex]?.scrollIntoView({ block: "nearest" });
  }, [highlightedIndex]);

  if (!open || items.length === 0) return null;

  return (
    <div
      // Clicking a suggestion would otherwise blur the input first (hiding this dropdown)
      // before the click/onSelect ever fires — swallow the mousedown so focus is kept.
      onMouseDown={(e) => e.preventDefault()}
      role="listbox"
      className={`absolute top-full left-0 w-full z-30 max-h-[420px] overflow-y-auto bg-white border border-t-0 border-gray-300 rounded-b-md shadow-lg ${className}`.trim()}
    >
      {items.map((item, index) => (
        <button
          key={item.key}
          ref={(el) => { itemRefs.current[index] = el; }}
          type="button"
          role="option"
          aria-selected={index === highlightedIndex}
          onClick={() => onSelect(item.label)}
          onMouseEnter={() => setHighlightedIndex(index)}
          className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-black transition-colors cursor-pointer ${
            index === highlightedIndex ? "bg-bg-gray" : ""
          }`}
        >
          {item.source === "recent" ? (
            <FiClock className="shrink-0 text-text-40" />
          ) : item.source === "popular" ? (
            <FiTrendingUp className="shrink-0 text-text-40" />
          ) : (
            <BiSearchAlt2 className="shrink-0 text-text-40" />
          )}
          <span className="truncate">{item.label}</span>
        </button>
      ))}
    </div>
  );
};

export default SearchSuggestions;
