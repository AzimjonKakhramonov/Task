import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import DatasetCard from "./cards/DatasetCard";
import DatasetCardSkeleton from "./cards/DatasetCardSkeleton";
import Pagination from "../shared/Pagination";
import EmptyState from "../shared/EmptyState";
import Reveal from "../shared/Reveal";
import SearchSuggestions from "../shared/SearchSuggestions";
import { getDatasets, getOrgList, getSphereList } from "../../api/dataApi";
import { useLocalizedText } from "../../utils";
import { useRecentSearches } from "../../hooks/useRecentSearches";
import { useDatasetDidYouMean } from "../../hooks/useDatasetDidYouMean";

const PAGE_SIZE = 10;

interface DatasetBrowserProps {
  title?: string;
  sidebarTitle: string;
  isAi?: boolean;
  // "hasAi" is the live API's actual field name for "has a web service" — confusingly
  // named on their end, not a typo here. See DatasetCard.tsx's WEB badge.
  hasAi?: boolean;
  orderType?: number;
  regionId?: number;
  isAral?: boolean;
  statusId?: number;
}

const DatasetBrowser = ({ title, sidebarTitle, isAi, hasAi, orderType, regionId, isAral, statusId }: DatasetBrowserProps) => {
  const { t } = useTranslation();
  const { getLocalizedText } = useLocalizedText();

  const [inputValue, setInputValue] = useState("");
  const [searchText, setSearchText] = useState("");
  const [orgId, setOrgId] = useState<number | undefined>(undefined);
  const [sphereId, setSphereId] = useState<string | undefined>(undefined);
  const [orgDropdownOpen, setOrgDropdownOpen] = useState(false);
  const [sphereDropdownOpen, setSphereDropdownOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { addSearch } = useRecentSearches();

  const { data: orgList = [] } = useQuery({
    queryKey: ["monitoringOrgList"],
    queryFn: getOrgList,
  });

  const { data: sphereList = [] } = useQuery({
    queryKey: ["datasetBrowserSphereList", isAi],
    queryFn: () => getSphereList(undefined, false, isAi),
  });

  const currentPage = page + 1;

  const { data, isLoading } = useQuery({
    queryKey: ["datasetBrowser", isAi, hasAi, orderType, regionId, isAral, statusId, page, searchText, orgId, sphereId],
    queryFn: () =>
      getDatasets({
        isAi,
        hasAi,
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
        sortType: 2,
        orderType,
        text: searchText,
        orgId,
        sphereId,
        regionId,
        isAral,
        statusId,
      }),
    placeholderData: (previousData) => previousData,
  });

  const items = data?.data ?? [];
  const total = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const resultIds = useMemo(() => new Set(items.map((item) => item.structId)), [items]);
  const hasSearched = !isLoading && searchText.trim() !== "";
  const noMatch = hasSearched && items.length === 0;
  const { didYouMean, similarItems } = useDatasetDidYouMean({
    query: searchText,
    enabled: hasSearched,
    noMatch,
    orgId,
    sphereId,
    excludeIds: resultIds,
  });

  useEffect(() => {
    setPage(0);
  }, [searchText, orgId, sphereId, regionId]);

  const handleSearch = (value: string = inputValue) => {
    const trimmed = value.trim();
    if (trimmed !== "") addSearch(trimmed);
    setSearchText(trimmed);
  };

  const handleDidYouMeanClick = () => {
    if (!didYouMean) return;
    const corrected = getLocalizedText(didYouMean.dataName);
    setInputValue(corrected);
    handleSearch(corrected);
  };

  const selectedOrgName = orgId
    ? getLocalizedText(orgList.find((org) => org.userOrgId === orgId)?.orgName)
    : t("monitoring.allOrgs");

  const selectedSphereName = sphereId
    ? getLocalizedText(sphereList.find((sphere) => sphere.guidId === sphereId)?.title)
    : t("monitoring.allSpheres");

  return (
    <>
      {title && <p className="text-h6 py-7">{title}</p>}

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative w-full md:w-64 shrink-0">
          <input
            data-global-search
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            placeholder={t("monitoring.namePlaceholder")}
            className="w-full px-2 py-1 bg-white text-black rounded-sm border-1 border-gray-300 outline-none"
          />
          <SearchSuggestions
            open={isSearchFocused}
            query={inputValue}
            onSelect={(value) => {
              setInputValue(value);
              setIsSearchFocused(false);
              handleSearch(value);
            }}
          />
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <button
            onClick={() => {
              setOrgDropdownOpen((open) => !open);
              setSphereDropdownOpen(false);
            }}
            className="w-full px-3 py-1 bg-white border-1 border-gray-300 rounded-sm flex items-center text-left"
          >
            <span className="truncate">{selectedOrgName}</span>
          </button>
          {orgDropdownOpen && (
            <div className="absolute z-20 top-9 left-0 w-full max-h-64 overflow-y-auto bg-white border-1 border-gray-300 rounded-sm shadow-lg">
              <p
                onClick={() => {
                  setOrgId(undefined);
                  setOrgDropdownOpen(false);
                }}
                className="px-4 py-2 cursor-pointer hover:bg-bg-gray hover:text-primary transition-colors"
              >
                {t("monitoring.allOrgs")}
              </p>
              {orgList.map((org) => (
                <p
                  key={org.id}
                  onClick={() => {
                    setOrgId(org.userOrgId);
                    setOrgDropdownOpen(false);
                  }}
                  className="px-4 py-2 cursor-pointer hover:bg-bg-gray hover:text-primary transition-colors"
                >
                  {getLocalizedText(org.orgName)}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <button
            onClick={() => {
              setSphereDropdownOpen((open) => !open);
              setOrgDropdownOpen(false);
            }}
            className="w-full px-3 py-1 bg-white border-1 border-gray-300 rounded-sm flex items-center text-left"
          >
            <span className="truncate">{selectedSphereName}</span>
          </button>
          {sphereDropdownOpen && (
            <div className="absolute z-20 top-9 left-0 w-full max-h-64 overflow-y-auto bg-white border-1 border-gray-300 rounded-sm shadow-lg">
              <p
                onClick={() => {
                  setSphereId(undefined);
                  setSphereDropdownOpen(false);
                }}
                className="px-4 py-2 cursor-pointer hover:bg-bg-gray hover:text-primary transition-colors"
              >
                {t("monitoring.allSpheres")}
              </p>
              {sphereList.map((sphere) => (
                <p
                  key={sphere.guidId}
                  onClick={() => {
                    setSphereId(sphere.guidId ?? undefined);
                    setSphereDropdownOpen(false);
                  }}
                  className="px-4 py-2 cursor-pointer hover:bg-bg-gray hover:text-primary transition-colors"
                >
                  {getLocalizedText(sphere.title)}
                </p>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => handleSearch()}
          className="shrink-0 px-6 py-1 font-semibold text-white bg-primary rounded-sm hover:opacity-90 transition-opacity"
        >
          {t("monitoring.search")}
        </button>
      </div>

      <p className="mb-5 text-black/70">
        {t("monitoring.dataCount")} {total}
      </p>

      <Reveal className="flex flex-col lg:flex-row gap-6 lg:gap-10">
        <div className="flex-1 min-w-0 flex flex-col gap-5">
          {isLoading ? (
            <div className="flex flex-col gap-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <DatasetCardSkeleton key={i} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col gap-6">
              <EmptyState message={t("monitoring.notFound")} />
              {noMatch && didYouMean && (
                <p className="text-body-1 text-black">
                  {t("common.didYouMean")}{" "}
                  <button
                    type="button"
                    onClick={handleDidYouMeanClick}
                    className="text-primary font-medium hover:underline cursor-pointer"
                  >
                    {getLocalizedText(didYouMean.dataName)}
                  </button>
                  ?
                </p>
              )}
            </div>
          ) : (
            items.map((item, i) => (
              <DatasetCard
                key={item.structId}
                item={item}
                className="animate-fade-in-up"
                style={{ animationDelay: `${i * 60}ms` }}
              />
            ))
          )}

          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-3" />

          {hasSearched && similarItems.length > 0 && (
            <div className="flex flex-col gap-4 mt-4">
              <p className="text-subtitle-2 text-primary-dark">{t("common.similarDatasets")}</p>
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

        <div className="bg-white rounded-xl p-6 w-full lg:w-[300px] shrink-0 h-fit">
          <p className="text-h6 mb-4">{sidebarTitle}</p>
          {sphereList.map((sphere) => (
            <div
              key={sphere.guidId}
              onClick={() => setSphereId(sphere.guidId ?? undefined)}
              className={`flex justify-between py-2 cursor-pointer transition-colors ${
                sphereId === sphere.guidId ? "text-primary" : "hover:text-primary"
              }`}
            >
              <span>{getLocalizedText(sphere.title)}</span>
              <span className="text-primary">{sphere.structCount}</span>
            </div>
          ))}
        </div>
      </Reveal>
    </>
  );
};

export default DatasetBrowser;
