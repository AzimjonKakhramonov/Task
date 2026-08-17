import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getVersions } from "../../api/dataApi";
import { useLocalizedText } from "../../utils";
import { exportRowsAsCsv, exportRowsAsJson, exportRowsAsXml } from "../../utils/export";
import Pagination from "../shared/Pagination";
import type { LocalizedField, TableCell, TableField, VersionEntry } from "../../types/data";

const VERSIONS_PAGE_SIZE = 10;

type ExportFormat = "xml" | "csv" | "json" | "xls";

const FILE_FORMATS: { key: ExportFormat; enabled: boolean }[] = [
    { key: "xml", enabled: true },
    { key: "csv", enabled: true },
    { key: "json", enabled: true },
    { key: "xls", enabled: false },
];

const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${dd}-${mm}-${d.getFullYear()}`;
};

const renderCell = (cell: TableCell | undefined, getLocalizedText: (f: LocalizedField | null | undefined) => string) => {
    if (!cell) return "—";
    if (cell.text) return getLocalizedText(cell.text);
    if (cell.data) return cell.data;
    return String(cell.default ?? "—");
};

const VersionsView = ({ structId, tableFields }: { structId: string; tableFields: TableField[] | undefined }) => {
    const { t } = useTranslation();
    const { getLocalizedText } = useLocalizedText();
    const [page, setPage] = useState(0);
    const [startInput, setStartInput] = useState("");
    const [endInput, setEndInput] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    useEffect(() => {
        setPage(0);
    }, [structId, startDate, endDate]);

    const { data } = useQuery({
        queryKey: ["versions", structId, page, startDate, endDate],
        queryFn: () =>
            getVersions({
                guidId: structId,
                limit: VERSIONS_PAGE_SIZE,
                offset: page * VERSIONS_PAGE_SIZE,
                startDate,
                endDate,
            }),
        enabled: !!structId,
        placeholderData: (prev) => prev,
    });

    const totalPages = Math.max(1, Math.ceil((data?.count ?? 0) / VERSIONS_PAGE_SIZE));

    const handleSearch = () => {
        setStartDate(startInput);
        setEndDate(endInput);
    };

    const handleExport = (entry: VersionEntry, format: ExportFormat) => {
        const config = FILE_FORMATS.find((f) => f.key === format);
        if (!config?.enabled) return;

        const fields = tableFields?.filter((f) => f.isVisible) ?? [];
        const headers = fields.map((f) => getLocalizedText(f.text));
        const rows = entry.updateDataList.map((row) =>
            fields.map((f) => renderCell(row.tableColumn[f.name], getLocalizedText))
        );
        const filename = `version-${formatDate(entry.dateTime)}.${format}`;

        if (format === "csv") exportRowsAsCsv(filename, headers, rows);
        else if (format === "json") exportRowsAsJson(filename, headers, rows);
        else if (format === "xml") exportRowsAsXml(filename, headers, rows);
    };

    return (
        <div className="bg-white rounded-2xl shadow-md mt-6 p-5 border border-black/5">
            <p className="text-subtitle-3 text-text-primary mb-3">{t("versions.period")}</p>
            <div className="flex flex-wrap items-center gap-3 mb-6">
                <input
                    type="date"
                    value={startInput}
                    onChange={(e) => setStartInput(e.target.value)}
                    className="border border-gray-200 rounded px-3 py-2 text-body-3 outline-none focus:border-primary transition-colors"
                />
                <span className="text-text-40">—</span>
                <input
                    type="date"
                    value={endInput}
                    onChange={(e) => setEndInput(e.target.value)}
                    className="border border-gray-200 rounded px-3 py-2 text-body-3 outline-none focus:border-primary transition-colors"
                />
                <button
                    type="button"
                    onClick={handleSearch}
                    className="bg-primary text-white text-body-3 font-semibold px-6 py-2 rounded hover:bg-primary-dark transition-colors cursor-pointer"
                >
                    {t("news.search")}
                </button>
            </div>

            {!data || data.data.length === 0 ? (
                <p className="text-center py-8 text-text-40 text-body-3">{t("versions.noVersions")}</p>
            ) : (
                <div className="divide-y divide-gray-200">
                    {data.data.map((entry) => (
                        <div key={entry.id} className="py-5 flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <p className="text-body-3 text-text-60 mb-1">{formatDate(entry.dateTime)}</p>
                                <p className="text-body-2 text-primary font-medium mb-1">
                                    {getLocalizedText(entry.dataName)}
                                </p>
                                <p className="text-body-3 text-text-40">
                                    {t("versions.source")}: {t("nav.portal")}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                {FILE_FORMATS.map(({ key, enabled }) => (
                                    <button
                                        key={key}
                                        type="button"
                                        disabled={!enabled}
                                        onClick={() => handleExport(entry, key)}
                                        title={
                                            enabled
                                                ? (t("table.downloadAs", { format: key.toUpperCase() }) as string)
                                                : (t("table.notAvailable") as string)
                                        }
                                        className={`text-xs font-semibold uppercase px-3 py-1.5 rounded transition-colors ${
                                            enabled
                                                ? "bg-primary-dark text-white hover:bg-primary cursor-pointer"
                                                : "bg-gray-200 text-gray-400 cursor-not-allowed"
                                        }`}
                                    >
                                        {key}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Pagination currentPage={page + 1} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-6" />
        </div>
    );
};

export default VersionsView;
