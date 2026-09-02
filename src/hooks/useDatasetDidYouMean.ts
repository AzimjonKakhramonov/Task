import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Fuse from "fuse.js";
import { getDatasets } from "../api/dataApi";
import { useLocalizedText } from "../utils";
import { buildCandidateTerms } from "../utils/searchCandidates";
import type { CardItem } from "../types/data";

interface UseDatasetDidYouMeanOptions {
  query: string;
  // Whether to fetch/rank candidates at all — "similar" is useful whether or not the search
  // itself found anything, so this should be true whenever there's a real completed search
  // (same idea as Result.tsx's showSimilarSection), not just on a zero-result one.
  enabled: boolean;
  // True once the real search has completed and found nothing — "did you mean" only makes
  // sense there (same trigger as Result.tsx's showNoMatch); a successful search has nothing
  // to "correct". The candidate pool itself doesn't depend on this.
  noMatch: boolean;
  // Scope candidates to one sphere/org, for pages whose own search is already scoped that way
  // (SphereDataSets, OrgDataSets) — a "similar" suggestion outside that scope wouldn't be useful there.
  sphereId?: string;
  orgId?: number;
  // Ids already visible in the real results — excluded so nothing shows up twice on the page.
  excludeIds?: Set<string>;
}

export const useDatasetDidYouMean = ({ query, enabled, noMatch, sphereId, orgId, excludeIds }: UseDatasetDidYouMeanOptions) => {
  const { getLocalizedText } = useLocalizedText();
  const trimmedQuery = query.trim();

  const { data: candidateItems = [] } = useQuery({
    queryKey: ["didYouMeanCandidates", trimmedQuery, sphereId, orgId],
    queryFn: async () => {
      const results = await Promise.all(
        buildCandidateTerms(trimmedQuery).map((term) =>
          getDatasets({ text: term, sphereId, orgId, limit: 30, offset: 0 })
        )
      );
      const byId = new Map<string, CardItem>();
      results.forEach((res) => res.data.forEach((item) => byId.set(item.structId, item)));
      return [...byId.values()];
    },
    enabled: enabled && trimmedQuery !== "",
  });

  const fuse = useMemo(() => {
    const candidates = candidateItems.map((item) => ({ item, name: getLocalizedText(item.dataName) })).filter((c) => c.name);
    return new Fuse(candidates, { keys: ["name"], threshold: 0.3, ignoreLocation: true, includeScore: true });
  }, [candidateItems, getLocalizedText]);

  const didYouMean = useMemo(() => {
    if (!noMatch || !trimmedQuery) return null;
    const [best] = fuse.search(trimmedQuery);
    return best ? best.item.item : null;
  }, [noMatch, fuse, trimmedQuery]);

  const similarItems = useMemo(
    () =>
      candidateItems
        .filter((item) => item.structId !== didYouMean?.structId && !excludeIds?.has(item.structId))
        .slice(0, 5),
    [candidateItems, didYouMean, excludeIds]
  );

  return { didYouMean, similarItems };
};
