import { Fragment, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Download } from "lucide-react";
import Fuse from "fuse.js";
import { getOrgMonitoring, getOrgList } from "../../api/dataApi";
import { triggerDownload, useLocalizedText } from "../../utils";
import { useRecentSearches } from "../../hooks/useRecentSearches";
import Spinner from "../shared/Spinner";
import EmptyState from "../shared/EmptyState";
import SearchSuggestions from "../shared/SearchSuggestions";
import type { OrgListItem, OrgMonitoringRow } from "../../types/data";

const fuseOptions = { threshold: 0.45, ignoreLocation: true, includeScore: true };

type CountKey =
  | "dataNewCount"
  | "dataNew6247Count"
  | "dataUpdateCount"
  | "dataUpdate6247Count"
  | "dataRejectCount"
  | "dataReject6247Count"
  | "dataOldCount"
  | "dataOld6247Count";

type MonitoringColLabel = "monitoring.colNew" | "monitoring.colUpdated" | "monitoring.colRejected" | "monitoring.colOld";

const SUB_COLUMNS: { all: CountKey; decree: CountKey; labelKey: MonitoringColLabel }[] = [
  { all: "dataNewCount", decree: "dataNew6247Count", labelKey: "monitoring.colNew" },
  { all: "dataUpdateCount", decree: "dataUpdate6247Count", labelKey: "monitoring.colUpdated" },
  { all: "dataRejectCount", decree: "dataReject6247Count", labelKey: "monitoring.colRejected" },
  { all: "dataOldCount", decree: "dataOld6247Count", labelKey: "monitoring.colOld" },
];

const decreeTotal = (row: OrgMonitoringRow): number =>
  row.dataNew6247Count + row.dataUpdate6247Count + row.dataReject6247Count + row.dataOld6247Count;

const MonitoringReport = () => {
  const { t } = useTranslation();
  const { getLocalizedText } = useLocalizedText();
  const [inputValue, setInputValue] = useState("");
  const [searchText, setSearchText] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { addSearch } = useRecentSearches();

  const { data, isLoading } = useQuery({
    queryKey: ["orgMonitoring", searchText],
    queryFn: () => getOrgMonitoring({ text: searchText, limit: 100, offset: 0 }),
    placeholderData: (previousData) => previousData,
  });

  const groups = data?.data ?? [];
  // orgMonitoring always returns every org-type category (Vazirliklar, Agentliklar...) even when
  // the text search matches nothing — it's each category's listOrg that empties out, not `groups`
  // itself. "No results" has to be judged by that, not by groups.length.
  const totalOrgCount = useMemo(() => groups.reduce((sum, g) => sum + g.listOrg.length, 0), [groups]);

  // Same org list Monitoring.tsx's own org-filter dropdown uses (shares its cache) — orgMonitoring's
  // own text= search doesn't help here since it's exactly what just came up empty; this is a
  // full, independent list to fuzzy-match "did you mean"/"similar" and live suggestions against.
  const { data: orgList = [] } = useQuery({
    queryKey: ["monitoringOrgList"],
    queryFn: getOrgList,
    enabled: searchText.trim() !== "" || isSearchFocused,
  });

  const orgFuse = useMemo(() => {
    const candidates = orgList.map((org) => ({ org, name: getLocalizedText(org.orgName) })).filter((c) => c.name);
    return new Fuse(candidates, { ...fuseOptions, keys: ["name"] });
  }, [orgList, getLocalizedText]);

  const hasSearched = searchText.trim() !== "";
  const noMatch = hasSearched && !isLoading && totalOrgCount === 0;

  const rankedOrgs = useMemo(
    () => (hasSearched ? orgFuse.search(searchText) : []),
    [hasSearched, orgFuse, searchText]
  );

  const didYouMeanOrg: OrgListItem | null =
    noMatch && rankedOrgs.length > 0 && (rankedOrgs[0].score ?? 1) < 0.3 ? rankedOrgs[0].item.org : null;

  const similarOrgs = rankedOrgs
    .filter((r) => r.item.org.id !== didYouMeanOrg?.id)
    .slice(0, 5)
    .map((r) => r.item.org);

  const totals = useMemo(() => {
    const rows = groups.flatMap((g) => g.listOrg);
    const sum = (key: keyof OrgMonitoringRow) => rows.reduce((acc, r) => acc + (r[key] as number), 0);
    return {
      dataCount: sum("dataCount"),
      dataNewCount: sum("dataNewCount"),
      dataNew6247Count: sum("dataNew6247Count"),
      dataUpdateCount: sum("dataUpdateCount"),
      dataUpdate6247Count: sum("dataUpdate6247Count"),
      dataRejectCount: sum("dataRejectCount"),
      dataReject6247Count: sum("dataReject6247Count"),
      dataOldCount: sum("dataOldCount"),
      dataOld6247Count: sum("dataOld6247Count"),
      decreeTotal: rows.reduce((acc, r) => acc + decreeTotal(r), 0),
    };
  }, [groups]);

  const handleSearch = (value: string = inputValue) => {
    const trimmed = value.trim();
    if (trimmed !== "") addSearch(trimmed);
    setInputValue(trimmed);
    setSearchText(trimmed);
  };

  const handleDidYouMeanClick = (org: OrgListItem) => {
    handleSearch(getLocalizedText(org.orgName));
  };

  const handleDownloadTable = () => {
    const headOrg = t("monitoring.colOrg");
    const headTotal = t("monitoring.colTotal");
    const headAll = t("monitoring.colAll");
    const headDecree = t("monitoring.colDecree");
    const subHeaders = SUB_COLUMNS.map((col) => t(col.labelKey));

    const groupBlocks = groups
      .map((group) => {
        const rows = group.listOrg
          .map(
            (org) => `<tr>
              <td>${getLocalizedText(org.text)}</td>
              <td align="center">${org.dataCount}</td>
              <td align="center">${decreeTotal(org)}</td>
              ${SUB_COLUMNS.map((col) => `<td align="center">${org[col.all]}</td><td align="center">${org[col.decree]}</td>`).join("")}
            </tr>`
          )
          .join("");
        return `
          <tr><th colspan="11" style="background:#1e3d78;color:#fff;">${getLocalizedText(group.text)}</th></tr>
          <tr style="background:#3369c7;color:#fff;">
            <th rowspan="2">${headOrg}</th>
            <th colspan="2">${headTotal}</th>
            ${subHeaders.map((label) => `<th colspan="2">${label}</th>`).join("")}
          </tr>
          <tr style="background:#598ce4;color:#fff;">
            ${Array.from({ length: 5 }).map(() => `<th>${headAll}</th><th>${headDecree}</th>`).join("")}
          </tr>
          ${rows}
        `;
      })
      .join("");

    const totalsRow = `
      <tr style="background:#1e3d78;color:#fff;font-weight:bold;">
        <td>${t("monitoring.total")}</td>
        <td align="center">${totals.dataCount}</td>
        <td align="center">${totals.decreeTotal}</td>
        <td align="center">${totals.dataNewCount}</td>
        <td align="center">${totals.dataNew6247Count}</td>
        <td align="center">${totals.dataUpdateCount}</td>
        <td align="center">${totals.dataUpdate6247Count}</td>
        <td align="center">${totals.dataRejectCount}</td>
        <td align="center">${totals.dataReject6247Count}</td>
        <td align="center">${totals.dataOldCount}</td>
        <td align="center">${totals.dataOld6247Count}</td>
      </tr>
    `;

    const html = `<html><head><meta charset="UTF-8"></head><body><table border="1">${groupBlocks}${totalsRow}</table></body></html>`;
    const blob = new Blob(["﻿", html], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, "monitoring-report.xls");
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex gap-4">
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
              fetchMatches={async () => orgList.map((org) => getLocalizedText(org.orgName)).filter(Boolean)}
              onSelect={(picked) => {
                setIsSearchFocused(false);
                handleSearch(picked);
              }}
            />
          </div>
          <button
            onClick={() => handleSearch()}
            className="shrink-0 px-6 py-1 font-semibold text-white bg-primary rounded-sm hover:opacity-90 transition-opacity"
          >
            {t("monitoring.search")}
          </button>
        </div>
        <button
          onClick={handleDownloadTable}
          disabled={totalOrgCount === 0}
          className="shrink-0 flex items-center gap-2 px-4 py-1 text-primary border-1 border-primary rounded-sm hover:bg-primary hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-primary"
        >
          <Download size={16} />
          {t("monitoring.downloadTable")}
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Spinner />
        </div>
      ) : totalOrgCount === 0 ? (
        <div className="flex flex-col gap-6">
          <EmptyState message={t("monitoring.notFound")} />
          {didYouMeanOrg && (
            <p className="text-body-1 text-black">
              {t("common.didYouMean")}{" "}
              <button
                type="button"
                onClick={() => handleDidYouMeanClick(didYouMeanOrg)}
                className="text-primary font-medium hover:underline cursor-pointer"
              >
                {getLocalizedText(didYouMeanOrg.orgName)}
              </button>
              ?
            </p>
          )}
          {similarOrgs.length > 0 && (
            <div className="flex flex-col gap-3">
              <p className="text-subtitle-2 text-primary-dark">{t("org.similarOrganizations")}</p>
              {similarOrgs.map((org) => (
                <div
                  key={org.id}
                  onClick={() => handleDidYouMeanClick(org)}
                  className="bg-white rounded-md px-6 py-4 cursor-pointer border border-gray-200 hover:border-primary/30 transition-colors"
                >
                  {getLocalizedText(org.orgName)}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {groups.map((group) => (
            <div key={group.orgType} className="bg-white rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] border-collapse text-sm">
                  <thead>
                    <tr>
                      <th colSpan={11} className="bg-primary-dark text-white text-center py-3 font-semibold">
                        {getLocalizedText(group.text)}
                      </th>
                    </tr>
                    <tr className="bg-primary text-white">
                      <th rowSpan={2} className="px-4 py-2 text-left align-middle border border-white/20">
                        {t("monitoring.colOrg")}
                      </th>
                      <th colSpan={2} className="px-3 py-2 border border-white/20">{t("monitoring.colTotal")}</th>
                      {SUB_COLUMNS.map((col) => (
                        <th key={col.labelKey} colSpan={2} className="px-3 py-2 border border-white/20">
                          {t(col.labelKey)}
                        </th>
                      ))}
                    </tr>
                    <tr className="bg-primary-light text-white text-xs">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Fragment key={idx}>
                          <th className="px-3 py-2 border border-white/20 font-normal">
                            {t("monitoring.colAll")}
                          </th>
                          <th className="px-3 py-2 border border-white/20 font-normal">
                            {t("monitoring.colDecree")}
                          </th>
                        </Fragment>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {group.listOrg.map((org) => (
                      <tr key={org.organizationId} className="border-b border-gray-100 even:bg-bg-gray/40">
                        <td className="px-4 py-2">{getLocalizedText(org.text)}</td>
                        <td className="px-3 py-2 text-center">{org.dataCount}</td>
                        <td className="px-3 py-2 text-center">{decreeTotal(org)}</td>
                        {SUB_COLUMNS.map((col) => (
                          <Fragment key={col.labelKey}>
                            <td className="px-3 py-2 text-center">{org[col.all]}</td>
                            <td className="px-3 py-2 text-center">{org[col.decree]}</td>
                          </Fragment>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          <div className="bg-white rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-sm">
                <tbody>
                  <tr className="bg-primary-dark text-white font-semibold">
                    <td className="px-4 py-3">{t("monitoring.total")}</td>
                    <td className="px-3 py-3 text-center">{totals.dataCount}</td>
                    <td className="px-3 py-3 text-center">{totals.decreeTotal}</td>
                    <td className="px-3 py-3 text-center">{totals.dataNewCount}</td>
                    <td className="px-3 py-3 text-center">{totals.dataNew6247Count}</td>
                    <td className="px-3 py-3 text-center">{totals.dataUpdateCount}</td>
                    <td className="px-3 py-3 text-center">{totals.dataUpdate6247Count}</td>
                    <td className="px-3 py-3 text-center">{totals.dataRejectCount}</td>
                    <td className="px-3 py-3 text-center">{totals.dataReject6247Count}</td>
                    <td className="px-3 py-3 text-center">{totals.dataOldCount}</td>
                    <td className="px-3 py-3 text-center">{totals.dataOld6247Count}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonitoringReport;
