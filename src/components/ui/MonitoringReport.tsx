import { Fragment, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getOrgMonitoring } from "../../api/dataApi";
import { useLocalizedText } from "../../utils";
import type { OrgMonitoringRow } from "../../types/data";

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

  const { data, isLoading } = useQuery({
    queryKey: ["orgMonitoring", searchText],
    queryFn: () => getOrgMonitoring({ text: searchText, limit: 100, offset: 0 }),
    placeholderData: (previousData) => previousData,
  });

  const groups = data?.data ?? [];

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

  const handleSearch = () => setSearchText(inputValue.trim());

  return (
    <div>
      <div className="flex gap-4 mb-6">
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder={t("monitoring.namePlaceholder")}
          className="flex-1 min-w-0 px-4 h-11 bg-white text-black rounded-md border border-gray-300"
        />
        <button
          onClick={handleSearch}
          className="shrink-0 px-6 h-11 font-semibold text-white bg-primary rounded-md hover:opacity-90 transition-opacity"
        >
          {t("monitoring.search")}
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
        </div>
      ) : groups.length === 0 ? (
        <p className="text-center py-8 text-text-60">{t("monitoring.notFound")}</p>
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
