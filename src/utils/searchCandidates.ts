// Which single word of a multi-word org/dataset name is "the distinctive one" isn't reliably
// guessable — bureaucratic names are full of filler words just as long as the word that's
// actually specific. Search EVERY word instead (substring match, server-side) — plus a shrunk
// prefix of longer ones, in case the typo sits inside that exact word and the literal word would
// never match anything — and merge all the hits into one pool. Whichever word the user got right
// (there's usually at least one) surfaces the real candidate; Fuse then ranks the merged pool
// against the full query to find the closest one. Shared by every "did you mean" search across
// the app (Result.tsx, useDatasetDidYouMean, useOrgDidYouMean) so the heuristic only lives once.
export const buildCandidateTerms = (query: string): string[] => {
  const words = query.trim().split(/\s+/).filter(Boolean);
  const terms = new Set<string>();
  words.forEach((w) => {
    if (w.length > 2) terms.add(w);
    if (w.length > 4) terms.add(w.slice(0, Math.ceil(w.length * 0.6)));
  });
  return [...terms];
};
