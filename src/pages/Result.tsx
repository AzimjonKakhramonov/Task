import { useMemo, useState } from "react";
import { useLocalizedText, triggerDownload } from "../utils";
import { useTranslation } from "react-i18next";
import { getDatasets, getDownloadUrl, type DownloadFormat } from "../api/dataApi";
import BodyContainer from "../components/shared/BodyContainer";
import ApiErrorState from "../components/shared/ApiErrorState";
import Spinner from "../components/shared/Spinner";
import { useSearchParams, useNavigate } from "react-router-dom";
import type { CardItem } from "../types/data";
import { useQuery } from "@tanstack/react-query";
import type { FilterConfig, FilterOptions } from "../types/filters";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import DownloadPurposeModal from "../components/ui/DownloadPurposeModal";
import DownloadFormatChips from "../components/ui/DownloadFormatChips";

// main/gettable's default page is only 80 of 13000+ datasets — searching that page client-side
// silently missed almost everything. Search server-side instead (text already matches id/name/org/etc.)
// and just refine the field-specific checkboxes client-side over that already-narrowed result.
const SEARCH_FETCH_LIMIT = 1000;



const Result = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const searchQuery = searchParams.get("search") || "";
  const filterOptions: FilterOptions = {
    id: searchParams.get("id") === "true",
    name: searchParams.get("name") === "true",
    org: searchParams.get("org") === "true",
    keyword: searchParams.get("keyword") === "true",
  };
  const [tempInputValue, setTempInputValue] = useState<string>(searchQuery)
  const [pendingDownload, setPendingDownload] = useState<{ structId: string; format: DownloadFormat } | null>(null);
  const { getLocalizedText } = useLocalizedText();
  const { t, i18n } = useTranslation();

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
    queryKey: ["searchDatasets", trimmedQuery],
    queryFn: async () => {
      const res = await getDatasets({ text: trimmedQuery, limit: SEARCH_FETCH_LIMIT, offset: 0 });
      return res.data;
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

    const query = searchQuery.toLowerCase().trim();
    if (!query) return allData

    const isAnyFilterEnabled = Object.values(filterOptions).some(Boolean);

    return allData.filter((item) => {
      const itemName =
        getLocalizedText(item.dataName)?.toLowerCase().trim() || "";
      const itemOrg =
        getLocalizedText(item.orgName)?.toLowerCase().trim() || "";
      const itemId = item.name?.toLowerCase().trim() || "";
      const itemKey =
        getLocalizedText(item.sphereName)?.toLowerCase().trim() || "";
      const fields = {
        name: itemName,
        org: itemOrg,
        id: itemId,
        keyword: itemKey,
      };
      if (!isAnyFilterEnabled) {
        return Object.values(fields).some(val => val.includes(query));
      }

      if (filterOptions.name && itemName.includes(query)) return true;
      if (filterOptions.org && itemOrg.includes(query)) return true;
      if (filterOptions.id && itemId.includes(query)) return true;
      if (filterOptions.keyword && itemKey.includes(query)) return true;

      return false;
    });
  }, [allData, searchQuery, filterOptions]);


  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set("search", tempInputValue);
        return next;
      });
    }
  };


  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner />
      </div>
    );
  }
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
              <input
                className="p-3 border-[0.2px] border-gray-500/50 rounded-md outline-none  focus-visible:outline-none  focus-visible:ring-0"
                type="text"
                value={tempInputValue}
                onChange={(e) => setTempInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
            <div className="flex  gap-10 items-center md:w-full flex-wrap">
              {filters.map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    className="scale-150 outline-none"
                    type="checkbox"
                    checked={filterOptions[key]}
                    onChange={(e) => {
                      setSearchParams((prev) => {
                        const next = new URLSearchParams(prev);
                        next.set(key, String(e.target.checked));
                        return next;
                      });
                    }}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
          <div className="mt-10 ">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-7">
                <p className="text-xl">{t("common.searchresults")}</p>
                <p>
                  {t("common.resultnumber")} {filteredData.length}{" "}
                </p>
              </div>
              {filteredData.length > 0 ? (
                filteredData.map((item) => (
                  <div
                    key={item.structId}
                    onClick={() => navigate(`/data/${item.structId}`)}
                    className="p-4 flex flex-col gap-4 bg-white rounded-xl cursor-pointer hover:shadow-2xl hover:shadow-primary/20 duration-300"
                  >
                    <p className="text-black/40 text-md">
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
                <p className="text-center py-8 text-text-60">{t("common.notFound")}</p>
              )}
            </div>
          </div>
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