import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { FiMapPin } from "react-icons/fi";
import { useLocalizedText, triggerDownload } from "../../utils";
import { getMainData, getDownloadUrl, type DownloadFormat } from "../../api/dataApi";
import Pagination from "../shared/Pagination";
import DownloadPurposeModal from "../ui/DownloadPurposeModal";
import type { MainDataResponse, TableCell, TableField } from "../../types/data";

// Fields carrying a coordinate (dataType 6 on the API) are rendered as a single
// "Geolocation" pin column instead of raw latitude/longitude columns — this
// matches how data.egov.uz itself renders these datasets.
const GEO_DATA_TYPE = 6;

export const TABLE_PAGE_SIZE = 20;

const FILE_FORMATS: DownloadFormat[] = ["xml", "csv", "json", "xls", "rdf"];

type DisplayColumn =
    | { kind: "field"; field: TableField }
    | { kind: "geo"; fields: TableField[] };

const buildDisplayColumns = (fields: TableField[]): DisplayColumn[] => {
    const columns: DisplayColumn[] = [];
    let geoInserted = false;

    fields.forEach((field) => {
        if (field.dataType === GEO_DATA_TYPE) {
            if (!geoInserted) {
                const geoFields = fields.filter((f) => f.dataType === GEO_DATA_TYPE);
                columns.push({ kind: "geo", fields: geoFields });
                geoInserted = true;
            }
            return;
        }
        columns.push({ kind: "field", field });
    });

    return columns;
};

const TableView = ({ structId }: { structId: string }) => {
    const { getLocalizedText } = useLocalizedText();
    const { t, i18n } = useTranslation();
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [page, setPage] = useState(0);
    const [pendingFormat, setPendingFormat] = useState<DownloadFormat | null>(null);

    useEffect(() => {
        setPage(0);
        setFilters({});
    }, [structId]);

    const { data: tableData } = useQuery({
        queryKey: ["getMainData", structId, page],
        queryFn: () => getMainData(structId, TABLE_PAGE_SIZE, page * TABLE_PAGE_SIZE),
        enabled: !!structId,
        placeholderData: (prev) => prev,
    });

    const totalPages = Math.max(1, Math.ceil((tableData?.count ?? 0) / TABLE_PAGE_SIZE));

    const columns = useMemo(
        () => buildDisplayColumns(tableData?.tableFields.filter((f) => f.isVisible) ?? []),
        [tableData]
    );

    const renderCell = (cell: TableCell | undefined) => {
        if (!cell) return "—";
        if (cell.text) return getLocalizedText(cell.text);
        if (cell.data) return cell.data;
        return String(cell.default ?? "—");
    };

    const columnLabel = (col: DisplayColumn) =>
        col.kind === "geo" ? t("table.geolocation") : getLocalizedText(col.field.text);

    const geoLink = (row: MainDataResponse["data"][number], fields: TableField[]) => {
        const values = fields.map((f) => renderCell(row.tableColumn[f.name]));
        const lat = values.find((_, i) => /lat/i.test(fields[i].name)) ?? values[0];
        const lng = values.find((_, i) => /lon|lng/i.test(fields[i].name)) ?? values[1];
        const coords = [lat, lng].filter((v) => v && v !== "—" && !Number.isNaN(Number(v)));
        return coords.length === 2 ? `https://www.google.com/maps?q=${coords[0]},${coords[1]}` : undefined;
    };

    const filteredRows = useMemo(() => {
        if (!tableData) return [];
        return tableData.data.filter((row) =>
            columns.every((col) => {
                if (col.kind === "geo") return true;
                const filterValue = filters[col.field.name];
                if (!filterValue) return true;
                return renderCell(row.tableColumn[col.field.name]).toLowerCase().includes(filterValue.toLowerCase());
            })
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tableData, columns, filters]);

    const handleConfirmDownload = () => {
        if (!pendingFormat) return;
        triggerDownload(getDownloadUrl(structId, pendingFormat, i18n.language));
    };

    if (!tableData) return null;

    return (
        <>
        <div className="bg-white rounded-2xl shadow-md mt-6 overflow-hidden border border-black/5">
            <div className="flex items-center justify-between flex-wrap gap-3 px-5 py-4 border-b border-black/5">
                <p className="text-subtitle-3 text-text-primary">
                    {t("monitoring.dataCount")} <span className="font-semibold">{tableData.count}</span>
                </p>
                <div className="flex items-center gap-2">
                    {FILE_FORMATS.map((format) => (
                        <button
                            key={format}
                            type="button"
                            onClick={() => setPendingFormat(format)}
                            title={t("table.downloadAs", { format: format.toUpperCase() }) as string}
                            className="text-xs font-semibold uppercase px-3 py-3 rounded transition-colors bg-primary text-white hover:bg-primary cursor-pointer"
                        >
                            {format}
                        </button>
                    ))}
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-primary">
                            {columns.map((col) => (
                                <th
                                    key={col.kind === "geo" ? "__geo__" : col.field.name}
                                    className={`p-3 text-xs text-white font-semibold uppercase tracking-wide break-words border-r border-white/10 last:border-r-0 ${
                                        col.kind === "geo" ? "w-20" : "max-w-[180px]"
                                    }`}
                                >
                                    {columnLabel(col)}
                                </th>
                            ))}
                        </tr>
                        <tr className="bg-white">
                            {columns.map((col) => (
                                <td
                                    key={col.kind === "geo" ? "__geo__" : col.field.name}
                                    className={`p-2 border border-gray-200 ${col.kind === "geo" ? "w-20" : "max-w-[180px]"}`}
                                >
                                    {col.kind === "field" && (
                                        <input
                                            type="text"
                                            value={filters[col.field.name] ?? ""}
                                            onChange={(e) =>
                                                setFilters((prev) => ({ ...prev, [col.field.name]: e.target.value }))
                                            }
                                            placeholder={getLocalizedText(col.field.text)}
                                            className="w-full text-body-3 border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-primary transition-colors"
                                        />
                                    )}
                                </td>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredRows.length === 0 && (
                            <tr>
                                <td colSpan={columns.length} className="p-6 text-center border border-black text-text-40 text-body-3">
                                    {t("table.noMatches")}
                                </td>
                            </tr>
                        )}
                        {filteredRows.map((row, i) => (
                            <tr key={row.id} className={i % 2 === 1 ? "bg-bg-gray  " : "bg-white"}>
                                {columns.map((col) => {
                                    if (col.kind === "geo") {
                                        const href = geoLink(row, col.fields);
                                        return (
                                            <td key={"__geo__"} className="p-3 text-body-3 align-top text-center w-20">
                                                {href ? (
                                                    <a
                                                        href={href}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title={t("table.openMap") as string}
                                                        className="inline-flex text-primary hover:text-primary-dark transition-colors"
                                                    >
                                                        <FiMapPin size={18} />
                                                    </a>
                                                ) : (
                                                    <span className="text-text-40">—</span>
                                                )}
                                            </td>
                                        );
                                    }

                                    return (
                                        <td
                                            key={col.field.name}
                                            className="p-3 text-body-3 border border-gray-200  whitespace-pre-line break-words max-w-[180px]"
                                        >
                                            {renderCell(row.tableColumn[col.field.name])}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        <Pagination currentPage={page + 1} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-6" />

        <DownloadPurposeModal
            open={pendingFormat !== null}
            onClose={() => setPendingFormat(null)}
            onConfirm={handleConfirmDownload}
        />
        </>
    );
};

export default TableView;
