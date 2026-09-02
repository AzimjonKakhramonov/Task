import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Fuse from "fuse.js";
import { getOrgs } from "../api/dataApi";
import { useLocalizedText } from "../utils";
import { buildCandidateTerms } from "../utils/searchCandidates";
import type { Organization } from "../types/data";

interface UseOrgDidYouMeanOptions {
  query: string;
  // Whether to fetch/rank candidates at all — mirrors useDatasetDidYouMean's `enabled`.
  enabled: boolean;
  // True once the real search has completed and found nothing — gates "did you mean" specifically.
  noMatch: boolean;
  // Ids already visible in the real results — excluded so nothing shows up twice on the page.
  excludeIds?: Set<number>;
}

export const useOrgDidYouMean = ({ query, enabled, noMatch, excludeIds }: UseOrgDidYouMeanOptions) => {
  const { getLocalizedText } = useLocalizedText();
  const trimmedQuery = query.trim();

  const { data: candidateOrgs = [] } = useQuery({
    queryKey: ["orgDidYouMeanCandidates", trimmedQuery],
    queryFn: async () => {
      const results = await Promise.all(buildCandidateTerms(trimmedQuery).map((term) => getOrgs({ text: term })));
      const byId = new Map<number, Organization>();
      results.forEach((orgs) => orgs.forEach((org) => byId.set(org.organizationId, org)));
      return [...byId.values()];
    },
    enabled: enabled && trimmedQuery !== "",
  });

  const fuse = useMemo(() => {
    const candidates = candidateOrgs.map((org) => ({ org, name: getLocalizedText(org.text) })).filter((c) => c.name);
    return new Fuse(candidates, { keys: ["name"], threshold: 0.3, ignoreLocation: true, includeScore: true });
  }, [candidateOrgs, getLocalizedText]);

  const didYouMean = useMemo(() => {
    if (!noMatch || !trimmedQuery) return null;
    const [best] = fuse.search(trimmedQuery);
    return best ? best.item.org : null;
  }, [noMatch, fuse, trimmedQuery]);

  const similarOrgs = useMemo(
    () =>
      candidateOrgs
        .filter((org) => org.organizationId !== didYouMean?.organizationId && !excludeIds?.has(org.organizationId))
        .slice(0, 5),
    [candidateOrgs, didYouMean, excludeIds]
  );

  return { didYouMean, similarOrgs };
};
