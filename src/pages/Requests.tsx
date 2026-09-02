import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import Fuse from "fuse.js";
import { BiSearchAlt2 } from "react-icons/bi";
import { FiPlus } from "react-icons/fi";
import Container from "../components/shared/Container";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import Pagination from "../components/shared/Pagination";
import Spinner from "../components/shared/Spinner";
import ApiErrorState from "../components/shared/ApiErrorState";
import EmptyState from "../components/shared/EmptyState";
import Reveal from "../components/shared/Reveal";
import SearchSuggestions from "../components/shared/SearchSuggestions";
import OffersTable from "../components/ui/OffersTable";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useRecentSearches } from "../hooks/useRecentSearches";
import { getOffers } from "../api/dataApi";
import { useLocalizedText } from "../utils";
import type { Offer } from "../types/data";

const PAGE_SIZE = 10;
// GetOffers has no server-side text filter at all, so "did you mean"/"similar"/live suggestions
// all have to work off one broad client-side fetch instead of a per-term server search like the
// dataset pages get — offers are a much smaller catalog than datasets, so this stays cheap.
const SUGGESTION_FETCH_LIMIT = 500;
const fuseOptions = { threshold: 0.45, ignoreLocation: true, includeScore: true };

const Requests = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { getLocalizedText } = useLocalizedText();
  const [inputValue, setInputValue] = useState("");
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { addSearch } = useRecentSearches();

  const { data, isLoading, error } = useQuery({
    queryKey: ["offersPage", page],
    queryFn: () => getOffers({ limit: PAGE_SIZE, offset: page * PAGE_SIZE, sortType: 1 }),
    placeholderData: (previousData) => previousData,
  });

  const offers = data?.data ?? [];
  const total = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = page + 1;

  // GetOffers has no server-side text filter, so search narrows the currently loaded page client-side
  const filteredOffers = useMemo<Offer[]>(() => {
    if (searchText === "") return offers;
    const query = searchText.toLowerCase();
    return offers.filter((offer) => getLocalizedText(offer.text).toLowerCase().includes(query));
  }, [offers, searchText, getLocalizedText]);

  const hasSearched = searchText.trim() !== "";
  const noMatch = hasSearched && !isLoading && filteredOffers.length === 0;

  // One broad fetch (offers total is a small catalog, unlike datasets) backs the dropdown's live
  // suggestions AND the "did you mean"/"similar" fallback below — no per-keystroke network calls.
  const { data: allOffersData } = useQuery({
    queryKey: ["allOffersForSuggestions"],
    queryFn: () => getOffers({ limit: SUGGESTION_FETCH_LIMIT, offset: 0, sortType: 1 }),
    enabled: hasSearched || isSearchFocused,
  });
  const allOffers = allOffersData?.data ?? [];

  const offerFuse = useMemo(() => {
    const candidates = allOffers.map((offer) => ({ offer, name: getLocalizedText(offer.text) })).filter((c) => c.name);
    return new Fuse(candidates, { ...fuseOptions, keys: ["name"] });
  }, [allOffers, getLocalizedText]);

  const rankedOffers = useMemo(
    () => (hasSearched ? offerFuse.search(searchText) : []),
    [hasSearched, offerFuse, searchText]
  );

  const didYouMeanOffer =
    noMatch && rankedOffers.length > 0 && (rankedOffers[0].score ?? 1) < 0.3 ? rankedOffers[0].item.offer : null;

  const filteredIds = useMemo(() => new Set(filteredOffers.map((offer) => offer.id)), [filteredOffers]);
  const similarOffers = rankedOffers
    .filter((r) => r.item.offer.id !== didYouMeanOffer?.id && !filteredIds.has(r.item.offer.id))
    .slice(0, 5)
    .map((r) => r.item.offer);

  const handleSearch = (value: string = inputValue) => {
    const trimmed = value.trim();
    if (trimmed !== "") addSearch(trimmed);
    setSearchText(trimmed);
  };

  const handleDidYouMeanClick = () => {
    if (!didYouMeanOffer) return;
    const corrected = getLocalizedText(didYouMeanOffer.text);
    setInputValue(corrected);
    handleSearch(corrected);
  };

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("offers.pageTitle"), to: undefined },
  ]);
  useDocumentTitle(t("offers.pageTitle"));

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <Breadcrumbs />
        <p className="text-h6 py-7">{t("offers.pageTitle")}</p>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="relative flex w-full gap-2 sm:w-auto">
            <input
              data-global-search
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder={t("offers.searchPlaceholder")}
              className="h-11 w-full min-w-0 rounded-md border border-gray-300 bg-white px-4 text-black sm:w-64 outline-none"
            />
            <button
              type="button"
              onClick={() => handleSearch()}
              title={t("offers.searchPlaceholder")}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-white text-primary"
            >
              <BiSearchAlt2 className="text-xl" />
            </button>
            <SearchSuggestions
              open={isSearchFocused}
              query={inputValue}
              className="sm:w-64"
              fetchMatches={async () => allOffers.map((offer) => getLocalizedText(offer.text)).filter(Boolean)}
              onSelect={(picked) => {
                setInputValue(picked);
                setIsSearchFocused(false);
                handleSearch(picked);
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => navigate("/requests")}
            title={t("offers.addRequest")}
            className="inline-flex h-11 items-center gap-2 rounded-md border border-primary px-4 font-medium text-primary transition-colors hover:bg-bg-primary"
          >
            <FiPlus />
            {t("offers.addRequest")}
          </button>
        </div>

        <Reveal className="bg-white rounded-xl">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Spinner />
            </div>
          ) : error ? (
            <ApiErrorState error={error} />
          ) : filteredOffers.length === 0 ? (
            <div className="flex flex-col gap-6 p-6">
              <EmptyState message={t("offers.notFound")} />
              {noMatch && didYouMeanOffer && (
                <p className="text-body-1 text-black">
                  {t("common.didYouMean")}{" "}
                  <button
                    type="button"
                    onClick={handleDidYouMeanClick}
                    className="text-primary font-medium hover:underline cursor-pointer"
                  >
                    {getLocalizedText(didYouMeanOffer.text)}
                  </button>
                  ?
                </p>
              )}
            </div>
          ) : (
            <OffersTable offers={filteredOffers} />
          )}
        </Reveal>

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-6" />

        {hasSearched && similarOffers.length > 0 && (
          <div className="flex flex-col gap-4 mt-6">
            <p className="text-subtitle-2 text-primary-dark">{t("offers.similarOffers")}</p>
            <div className="bg-white rounded-xl">
              <OffersTable offers={similarOffers} />
            </div>
          </div>
        )}

        <p className="mt-4 flex items-center gap-2 text-text-60">
          {t("offers.procedureFootnote")}
          <a
            href="/ТАРТИБ.pdf"
            download
            title={t("offers.procedureFootnote")}
            className="inline-flex text-primary transition-colors hover:text-primary-dark"
          >
            <img src="https://data.egov.uz/_nuxt/img/download.51434e1.svg" alt="" />
          </a>
        </p>
      </Container>
    </div>
  );
};

export default Requests;
