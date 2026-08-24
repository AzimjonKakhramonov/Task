import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getVersions, type DownloadFormat } from "../../api/dataApi";
import { useLocalizedText } from "../../utils";
import { exportRowsAsCsv, exportRowsAsJson, exportRowsAsXml, exportRowsAsXls } from "../../utils/export";
import Pagination from "../shared/Pagination";
import DownloadPurposeModal from "../ui/DownloadPurposeModal";
import DownloadFormatChips from "../ui/DownloadFormatChips";
import type { LocalizedField, TableCell, TableField, VersionEntry } from "../../types/data";

const VERSIONS_PAGE_SIZE = 10;

// no rdf in the version-history row — confirmed against the live site
const VERSION_FORMATS: DownloadFormat[] = ["xml", "csv", "json", "xls"];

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
    const [pendingExport, setPendingExport] = useState<{ entry: VersionEntry; format: DownloadFormat } | null>(null);

    useEffect(() => {
        setPage(0);
    }, [structId, startDate, endDate]);

    const { data, isLoading } = useQuery({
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

    const handleConfirmExport = () => {
        if (!pendingExport) return;
        const { entry, format } = pendingExport;

        const fields = tableFields?.filter((f) => f.isVisible) ?? [];
        const headers = fields.map((f) => getLocalizedText(f.text));
        const rows = entry.updateDataList.map((row) =>
            fields.map((f) => renderCell(row.tableColumn[f.name], getLocalizedText))
        );
        const filename = `version-${formatDate(entry.dateTime)}.${format}`;

        if (format === "csv") exportRowsAsCsv(filename, headers, rows);
        else if (format === "json") exportRowsAsJson(filename, headers, rows);
        else if (format === "xml") exportRowsAsXml(filename, headers, rows);
        else if (format === "xls") exportRowsAsXls(filename, headers, rows);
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

            {isLoading ? (
                <div className="flex justify-center items-center py-8">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
                </div>
            ) : !data || data.data.length === 0 ? (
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
                            <div className="shrink-0">
                                <DownloadFormatChips
                                    formats={VERSION_FORMATS}
                                    onSelect={(format) => setPendingExport({ entry, format })}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Pagination currentPage={page + 1} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-6" />

            <DownloadPurposeModal
                open={pendingExport !== null}
                onClose={() => setPendingExport(null)}
                onConfirm={handleConfirmExport}
            />
        </div>
    );
};

export default VersionsView;
