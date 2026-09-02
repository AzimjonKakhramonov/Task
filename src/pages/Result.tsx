import { useEffect, useMemo, useState } from "react";
import Fuse from "fuse.js";
import { BiSearchAlt2 } from "react-icons/bi";
import { FiEye } from "react-icons/fi";
import { useLocalizedText, triggerDownload } from "../utils";
import { useTranslation } from "react-i18next";
import { getDatasets, searchDatasets, getOrgs, getDownloadUrl, type DownloadFormat } from "../api/dataApi";
import BodyContainer from "../components/shared/BodyContainer";
import ApiErrorState from "../components/shared/ApiErrorState";
import Spinner from "../components/shared/Spinner";
import EmptyState from "../components/shared/EmptyState";
import Reveal from "../components/shared/Reveal";
import SearchSuggestions from "../components/shared/SearchSuggestions";
import { useSearchParams, useNavigate } from "react-router-dom";
import type { CardItem, LocalizedField, Organization } from "../types/data";
import { useQuery } from "@tanstack/react-query";
import type { FilterConfig, FilterKey, FilterOptions } from "../types/filters";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useRecentSearches } from "../hooks/useRecentSearches";
import { useRecentlyViewed } from "../hooks/useRecentlyViewed";
import { buildCandidateTerms } from "../utils/searchCandidates";
import DownloadPurposeModal from "../components/ui/DownloadPurposeModal";
import DownloadFormatChips from "../components/ui/DownloadFormatChips";
import DatasetCard from "../components/ui/cards/DatasetCard";
import Pagination from "../components/shared/Pagination";

// getLocalizedText only exposes the *current UI language's* text — comparing that against the
// search query would miss a match typed in a different language than the active locale (e.g.
// searching a Russian org name while the interface is in Uzbek). The field itself carries all
// 4 languages, so check them all rather than only the one currently displayed.
const matchesQuery = (field: LocalizedField | undefined, query: string): boolean =>
  [field?.rusText, field?.uzbText, field?.uzbKrText, field?.engText].some((text) =>
    text?.toLowerCase().includes(query)
  );

// main/gettable's default page is only 80 of 13000+ datasets — searching that page client-side
// silently missed almost everything. Search server-side instead (text already matches id/name/org/etc.)
// and just refine the field-specific checkboxes client-side over that already-narrowed result.
const SEARCH_FETCH_LIMIT = 1000;
const PAGE_SIZE = 10;
const FILTER_KEYS: FilterKey[] = ["id", "name", "org", "keyword"];



const Result = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const searchQuery = searchParams.get("search") || "";
  // Kept in local state (not read straight from searchParams) so a checkbox click updates
  // instantly — routing every keystroke/click through a router navigation before the checkbox
  // could reflect it made toggling feel laggy (~100ms visible delay). Still synced to the URL
  // below so filtered searches stay shareable/bookmarkable, same as `search` itself.
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    id: searchParams.get("id") === "true",
    name: searchParams.get("name") === "true",
    org: searchParams.get("org") === "true",
    keyword: searchParams.get("keyword") === "true",
  });
  const [tempInputValue, setTempInputValue] = useState<string>(searchQuery)
  const [pendingDownload, setPendingDownload] = useState<{ structId: string; format: DownloadFormat } | null>(null);
  const [page, setPage] = useState(0);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { getLocalizedText } = useLocalizedText();
  const { t, i18n } = useTranslation();
  const { addSearch } = useRecentSearches();
  const { viewedIds } = useRecentlyViewed();

  const handleConfirmDownload = () => {
    if (!pendingDownload) return;
    triggerDownload(getDownloadUrl(pendingDownload.structId, pendingDownload.format, i18n.language));
  };

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("common.searchresults"), to: undefined },
  ]);
  useDocumentTitle(searchQuery ? `${t("common.searchresults")}: ${searchQuery}` : t("common.searchresults"));


  const trimmedQuery = searchQuery.trim();

  const {
    data: allData = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["searchDatasets", trimmedQuery, filterOptions.org],
    queryFn: async () => {
      if (filterOptions.org) {
        // "Organization" isn't a text search within orgName — on the live site it resolves the
        // typed text to an actual organization, then lists *everything* that org has published
        // (confirmed: Ref/GetOrg found "Министерство транспорта..." at orgId 456, gettable?orgId=456
        // returned 28 datasets, matching the live site's own count within one — presumably one
        // dataset was added/removed between the two checks). A substring match against orgName only
        // ever turned up the couple of datasets whose own name/description happened to repeat the
        // org's name — not what "search by organization" means.
        const orgs = await getOrgs({ text: trimmedQuery });
        const perOrg = await Promise.all(
          orgs.map((org) => getDatasets({ orgId: org.organizationId, limit: SEARCH_FETCH_LIMIT, offset: 0 }))
        );
        return perOrg.flatMap((res) => res.data);
      }

      const res = await getDatasets({ text: trimmedQuery, limit: SEARCH_FETCH_LIMIT, offset: 0 });
      if (res.data.length > 0 || !trimmedQuery.includes(" ")) {
        return res.data;
      }
      // main/gettable's text search only matches a single word — "Министерство транспорта"
      // returns nothing even though both words individually match (confirmed live). Main/GetSearch
      // is a separate endpoint that does real phrase search, so retry the exact same query there
      // instead of guessing at a shorter one. It doesn't return fullCount, so download-format
      // chips won't show for results found this way — acceptable since this path only runs when
      // the primary search already came up completely empty.
      const fallbackRes = await searchDatasets({ text: trimmedQuery, limit: SEARCH_FETCH_LIMIT, offset: 0 });
      return fallbackRes.data;
    },
    enabled: trimmedQuery !== "",
  });




  const filters = useMemo<FilterConfig[]>(() => [
    { key: "id", label: t("common.dataId") || "Dataset's ID" },
    { key: "name", label: t("common.name") || "Name" }, // Use t if you have translations, else fallback
    { key: "org", label: t("common.organization") || "Organization" },
    { key: "keyword", label: t("common.keyword") || "Key Word" },
  ], [t])



  const filteredData = useMemo<CardItem[]>(() => {
    // Organization mode already fetched exactly the right set (that org's datasets, in full) —
    // re-running a text filter over it would only throw away entries whose own name/description
    // doesn't happen to repeat the org's name, which defeats the point of "show me everything
    // this organization publishes".
    if (filterOptions.org) return allData;

    const query = searchQuery.toLowerCase().trim();
    if (!query) return allData

    const isAnyFilterEnabled = filterOptions.id || filterOptions.name || filterOptions.keyword;

    return allData.filter((item) => {
      const itemId = item.name?.toLowerCase().trim() || "";
      const matchesName = matchesQuery(item.dataName, query);
      const matchesOrg = matchesQuery(item.orgName, query);
      const matchesKeyword = matchesQuery(item.sphereName, query);
      const matchesId = itemId.includes(query);

      if (!isAnyFilterEnabled) {
        return matchesName || matchesOrg || matchesId || matchesKeyword;
      }

      if (filterOptions.name && matchesName) return true;
      if (filterOptions.id && matchesId) return true;
      if (filterOptions.keyword && matchesKeyword) return true;

      return false;
    });
  }, [allData, searchQuery, filterOptions]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const pagedData = useMemo(
    () => filteredData.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE),
    [filteredData, page]
  );

  // Which single field is actually being searched — drives the wording of the "no match"
  // message and which candidate pool/field "did you mean" and "similar" are built from.
  const activeFilter: FilterKey = filterOptions.org
    ? "org"
    : filterOptions.id
      ? "id"
      : filterOptions.keyword
        ? "keyword"
        : "name";

  // A real, completed search that still turned up nothing.
  const showNoMatch = !isLoading && trimmedQuery !== "" && filteredData.length === 0;
  // "Similar" is useful whether or not the search itself found anything.
  const showSimilarSection = !isLoading && trimmedQuery !== "";

  const noMatchMessageKey =
    activeFilter === "org" ? "common.noExactMatchOrg"
      : activeFilter === "id" ? "common.noExactMatchId"
        : activeFilter === "keyword" ? "common.noExactMatchKeyword"
          : "common.noExactMatch";

  const similarHeadingKey =
    activeFilter === "org" ? "common.similarOrgDatasets"
      : activeFilter === "id" ? "common.similarIdDatasets"
        : activeFilter === "keyword" ? "common.similarKeywordDatasets"
          : "common.similarDatasets";

  // --- name / id / keyword modes: candidates are datasets, just ranked against a different field ---
  const { data: similarData } = useQuery({
    queryKey: ["similarDatasets", trimmedQuery],
    queryFn: async () => {
      const results = await Promise.all(
        buildCandidateTerms(trimmedQuery).map((term) => getDatasets({ text: term, limit: 30, offset: 0 }))
      );
      const byId = new Map<string, CardItem>();
      results.forEach((res) => res.data.forEach((item) => byId.set(item.structId, item)));
      return [...byId.values()];
    },
    enabled: showSimilarSection && activeFilter !== "org",
  });

  const candidateItems = similarData ?? [];

  // id mode is "typo in the code", keyword mode is really sphereName (see matchesQuery's comment
  // on the keyword workaround above) — everything else corrects against the dataset's own name.
  const datasetMatchLabel = (item: CardItem): string => {
    if (activeFilter === "id") return item.name ?? "";
    if (activeFilter === "keyword") return getLocalizedText(item.sphereName);
    return getLocalizedText(item.dataName);
  };

  // Rank those same (substring-matched, unordered) candidates against the FULL query so the
  // closest one can be singled out as a "did you mean" correction, same idea as SearchSuggestions'
  // typeahead — but a tight threshold here means most real queries won't clear it (see below,
  // the plain "similar" list must NOT depend on this ranking succeeding). Only meaningful when
  // the search actually failed — a successful search has nothing to "correct".
  const didYouMeanFuse = useMemo(() => {
    const candidates = candidateItems.map((item) => ({ item, name: datasetMatchLabel(item) })).filter((c) => c.name);
    return new Fuse(candidates, { keys: ["name"], threshold: 0.3, ignoreLocation: true, includeScore: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidateItems, activeFilter, getLocalizedText]);

  const didYouMeanDataset = useMemo(() => {
    if (!showNoMatch || !trimmedQuery || activeFilter === "org") return null;
    const [best] = didYouMeanFuse.search(trimmedQuery);
    return best ? best.item.item : null;
  }, [showNoMatch, didYouMeanFuse, trimmedQuery, activeFilter]);

  // Already relevant by construction (each one matched the query's first word/prefix server-side)
  // — shown as-is regardless of whether a "did you mean" was confident enough to also promote one.
  // Excludes anything already visible in the real results so nothing appears twice on the page.
  const resultIds = useMemo(() => new Set(filteredData.map((item) => item.structId)), [filteredData]);
  const datasetSimilarItems = candidateItems
    .filter((item) => item.structId !== didYouMeanDataset?.structId && !resultIds.has(item.structId))
    .slice(0, 5);

  // --- org mode: candidates are organizations (search-by-org resolves a name to an org, not a
  // dataset — see the main query above), "similar" falls back to that org's own datasets ---
  const { data: candidateOrgs } = useQuery({
    queryKey: ["similarOrgs", trimmedQuery],
    queryFn: async () => {
      const results = await Promise.all(buildCandidateTerms(trimmedQuery).map((term) => getOrgs({ text: term })));
      const byId = new Map<number, Organization>();
      results.forEach((orgs) => orgs.forEach((org) => byId.set(org.organizationId, org)));
      return [...byId.values()];
    },
    enabled: showSimilarSection && activeFilter === "org",
  });

  const orgFuse = useMemo(() => {
    const candidates = (candidateOrgs ?? []).map((org) => ({ org, name: getLocalizedText(org.text) })).filter((c) => c.name);
    return new Fuse(candidates, { keys: ["name"], threshold: 0.45, ignoreLocation: true, includeScore: true });
  }, [candidateOrgs, getLocalizedText]);

  const bestOrgMatch = useMemo(
    () => (activeFilter === "org" && trimmedQuery ? orgFuse.search(trimmedQuery)[0] : undefined),
    [activeFilter, orgFuse, trimmedQuery]
  );
  const didYouMeanOrg = showNoMatch && bestOrgMatch && (bestOrgMatch.score ?? 1) < 0.3 ? bestOrgMatch.item.org : null;

  const { data: orgSimilarData } = useQuery({
    queryKey: ["similarOrgDatasets", bestOrgMatch?.item.org.organizationId],
    queryFn: () => getDatasets({ orgId: bestOrgMatch!.item.org.organizationId, limit: 5, offset: 0 }),
    enabled: showSimilarSection && activeFilter === "org" && !!bestOrgMatch,
  });
  const orgSimilarItems = (orgSimilarData?.data ?? []).filter((item) => !resultIds.has(item.structId));

  // --- unified for render, regardless of which mode produced them ---
  const didYouMeanLabel =
    activeFilter === "org"
      ? didYouMeanOrg ? getLocalizedText(didYouMeanOrg.text) : null
      : didYouMeanDataset ? getLocalizedText(didYouMeanDataset.dataName) : null;

  const handleDidYouMeanClick = () => {
    if (!didYouMeanLabel) return;
    setTempInputValue(didYouMeanLabel);
    handleSearch(didYouMeanLabel);
  };

  const similarItems = activeFilter === "org" ? orgSimilarItems : datasetSimilarItems;

  useEffect(() => {
    setPage(0);
  }, [searchQuery, filterOptions]);

  // Only one field can be searched at a time — with several active at once there's no single
  // coherent "no match"/"did you mean" story to tell (which field would it even be correcting?).
  const toggleFilter = (key: FilterConfig["key"], checked: boolean) => {
    const next: FilterOptions = { id: false, name: false, org: false, keyword: false };
    if (checked) next[key] = true;
    setFilterOptions(next);
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      FILTER_KEYS.forEach((k) => params.set(k, String(next[k])));
      return params;
    });
  };

  const handleSearch = (value: string = tempInputValue) => {
    if (value.trim() !== "") addSearch(value);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("search", value);
      return next;
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };


  if (error) return <ApiErrorState error={error} />;

  return (
    <div className=" flex-1  pb-10  bg-bg-gray">
      <BodyContainer>
        <div className="  flex flex-col">
          <div className="bg-white p-7 mt-20 gap-10 flex flex-col">
            <div className="flex flex-col gap-5">
              <p className="text-[26px] text-gray-800/80 font-semibold">
                {t("common.serintro")}
              </p>
              <div className="relative">
                <input
                  className="w-full p-3 pr-12 border-[0.2px] border-gray-500/50 rounded-md outline-none  focus-visible:outline-none  focus-visible:ring-0"
                  type="text"
                  data-global-search
                  value={tempInputValue}
                  onChange={(e) => setTempInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                />
                <button
                  type="button"
                  onClick={() => handleSearch()}
                  title={t("common.find")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl text-primary-light cursor-pointer"
                >
                  <BiSearchAlt2 />
                </button>
                <SearchSuggestions
                  open={isSearchFocused}
                  query={tempInputValue}
                  onSelect={(value) => {
                    setTempInputValue(value);
                    setIsSearchFocused(false);
                    handleSearch(value);
                  }}
                />
              </div>
            </div>
            <div className="flex  gap-10 items-center md:w-full flex-wrap">
              {filters.map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    className="scale-150 outline-none"
                    type="checkbox"
                    checked={filterOptions[key]}
                    onChange={(e) => toggleFilter(key, e.target.checked)}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
          <Reveal className="mt-10">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-7">
                <p className="text-xl">{t("common.searchresults")}</p>
                {!isLoading && (
                  <p>
                    {t("common.resultnumber")} {filteredData.length}{" "}
                  </p>
                )}
              </div>
              {isLoading ? (
                <div className="flex justify-center items-center py-20">
                  <Spinner />
                </div>
              ) : pagedData.length > 0 ? (
                pagedData.map((item, i) => (
                  <div
                    key={item.structId}
                    onClick={() => navigate(`/data/${item.structId}`)}
                    style={{ animationDelay: `${i * 60}ms` }}
                    className="p-4 flex flex-col gap-4 bg-white rounded-xl cursor-pointer animate-fade-in-up hover:shadow-2xl hover:shadow-primary/20 duration-300"
                  >
                    <p className="flex items-center gap-1.5 text-black/40 text-md">
                      {viewedIds.has(item.structId) && <FiEye title={t("common.viewed")} />}
                      {item.lastUpdate?.slice(0, 10) || ""}
                    </p>
                    <p className=" leading-snug text-black text-body-1">
                      {getLocalizedText(item.dataName)}
                    </p>
                    <p className="text-primary-dark text-body-2">
                      {getLocalizedText(item.orgName)}
                    </p>
                    <p className=" text-black  text-body-1 leading-snug">
                      {item.name}
                    </p>
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="bg-info-light text-md  px-2 py-1 rounded-md text-white">
                        {getLocalizedText(item.sphereName)}
                      </span>
                      {(item.fullCount ?? 0) > 0 && (
                        <DownloadFormatChips
                          onSelect={(format) => setPendingDownload({ structId: item.structId, format })}
                        />
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col gap-6">
                  <EmptyState message={showNoMatch ? t(noMatchMessageKey) : t("common.notFound")} />
                  {showNoMatch && didYouMeanLabel && (
                    <p className="text-body-1 text-black">
                      {t("common.didYouMean")}{" "}
                      <button
                        type="button"
                        onClick={handleDidYouMeanClick}
                        className="text-primary font-medium hover:underline cursor-pointer"
                      >
                        {didYouMeanLabel}
                      </button>
                      ?
                    </p>
                  )}
                </div>
              )}
              {!isLoading && (
                <Pagination currentPage={page + 1} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-2" />
              )}
              {showSimilarSection && similarItems.length > 0 && (
                <div className="flex flex-col gap-4 mt-4">
                  <p className="text-subtitle-2 text-primary-dark">{t(similarHeadingKey)}</p>
                  {similarItems.map((item, i) => (
                    <DatasetCard
                      key={item.structId}
                      item={item}
                      className="animate-fade-in-up"
                      style={{ animationDelay: `${i * 60}ms` }}
                    />
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </BodyContainer>
      <DownloadPurposeModal
        open={pendingDownload !== null}
        onClose={() => setPendingDownload(null)}
        onConfirm={handleConfirmDownload}
      />
    </div>
  );
};

export default Result;