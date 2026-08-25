import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import Container from "../components/shared/Container";
import NarrowContainer from "../components/shared/NarrowContainer";
import Spinner from "../components/shared/Spinner";
import DatasetCard from "../components/ui/cards/DatasetCard";
import MonitoringReport from "../components/ui/MonitoringReport";
import Pagination from "../components/shared/Pagination";
import { getDatasets, getOrgList, getSphereList } from "../api/dataApi";
import { useLocalizedText } from "../utils";

type Tab = "updated" | "outdated" | "report";

const STATUS_BY_TAB = { updated: 2, outdated: 5 } as const;
const PAGE_SIZE = 10;

// info / secondary / primary — one accent per tab, tokens defined in index.css (survives high-contrast/colorblind modes)
const TAB_ACTIVE_CLASS: Record<Tab, string> = {
  updated: "bg-accent text-white",
  outdated: "bg-secondary-dark text-white",
  report: "bg-primary text-white",
};
const TAB_INACTIVE_CLASS: Record<Tab, string> = {
  updated: "bg-white text-black hover:bg-accent hover:text-white",
  outdated: "bg-white text-black hover:bg-secondary-dark hover:text-white",
  report: "bg-white text-black hover:bg-primary hover:text-white",
};

const Monitoring = () => {
  const { t } = useTranslation();
  const { getLocalizedText } = useLocalizedText();

  const [activeTab, setActiveTab] = useState<Tab>("updated");
  const [inputValue, setInputValue] = useState("");
  const [searchText, setSearchText] = useState("");
  const [orgId, setOrgId] = useState<number | undefined>(undefined);
  const [sphereId, setSphereId] = useState<string | undefined>(undefined);
  const [orgDropdownOpen, setOrgDropdownOpen] = useState(false);
  const [sphereDropdownOpen, setSphereDropdownOpen] = useState(false);
  const [page, setPage] = useState(0);

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("monitoring.title"), to: undefined },
  ]);
  useDocumentTitle(t("monitoring.title"));

  const { data: orgList = [] } = useQuery({
    queryKey: ["monitoringOrgList"],
    queryFn: getOrgList,
  });

  const { data: sphereList = [] } = useQuery({
    queryKey: ["spheres"],
    queryFn: () => getSphereList(),
  });

  const isListTab = activeTab === "updated" || activeTab === "outdated";
  const currentPage = page + 1;

  const { data, isLoading } = useQuery({
    queryKey: ["monitoringData", activeTab, page, searchText, orgId, sphereId],
    queryFn: () =>
      getDatasets({
        statusId: STATUS_BY_TAB[activeTab as "updated" | "outdated"],
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
        text: searchText,
        orgId,
        sphereId,
      }),
    enabled: isListTab,
    placeholderData: (previousData) => previousData,
  });

  const items = data?.data ?? [];
  const total = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    setPage(0);
  }, [activeTab, searchText, orgId, sphereId]);

  const handleSearch = () => setSearchText(inputValue.trim());

  const switchTab = (tab: Tab) => {
    setActiveTab(tab);
    setOrgDropdownOpen(false);
    setSphereDropdownOpen(false);
  };

  const selectedOrgName = orgId
    ? getLocalizedText(orgList.find((org) => org.userOrgId === orgId)?.orgName)
    : t("monitoring.allOrgs");

  const selectedSphereName = sphereId
    ? getLocalizedText(sphereList.find((sphere) => sphere.guidId === sphereId)?.title)
    : t("monitoring.allSpheres");

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <Breadcrumbs />
        <NarrowContainer>
          <p className="text-h6 py-7">{t("monitoring.title")}</p>

          <div className="flex flex-wrap gap-3 mb-6">
            {(["updated", "outdated", "report"] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => switchTab(tab)}
                className={`px-8 py-3 rounded-lg font-medium transition-colors ${activeTab === tab ? TAB_ACTIVE_CLASS[tab] : TAB_INACTIVE_CLASS[tab]
                  }`}
              >
                {tab === "updated"
                  ? t("monitoring.tabUpdated")
                  : tab === "outdated"
                    ? t("monitoring.tabOutdated")
                    : t("monitoring.tabReport")}
              </button>
            ))}
          </div>

          {isListTab ? (
            <>
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder={t("monitoring.namePlaceholder")}
                  className="w-full md:w-64 shrink-0 px-2 py-1 bg-white text-black rounded-sm border-1 border-gray-300 outline-none"
                />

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
                  onClick={handleSearch}
                  className="shrink-0 px-6 py-1 font-semibold text-white bg-primary rounded-sm hover:opacity-90 transition-opacity"
                >
                  {t("monitoring.search")}
                </button>
              </div>

              <p className="mb-5 text-black/70">
                {t("monitoring.dataCount")} {total}
              </p>

              {isLoading ? (
                <div className="flex justify-center items-center py-20">
                  <Spinner />
                </div>
              ) : items.length === 0 ? (
                <p className="text-center py-8 text-text-60">{t("monitoring.notFound")}</p>
              ) : (
                <div className="flex flex-col gap-5">
                  {items.map((item) => (
                    <DatasetCard key={item.structId} item={item} monitoringStatus={activeTab} />
                  ))}
                </div>
              )}

              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-8" />
            </>
          ) : (
            <MonitoringReport />
          )}
        </NarrowContainer>
      </Container>
    </div>
  );
};

export default Monitoring;
