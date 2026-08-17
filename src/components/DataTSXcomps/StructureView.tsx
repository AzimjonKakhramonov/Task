import { useTranslation } from "react-i18next";
import type { TableField } from "../../types/data";

// Same coordinate-field marker used by TableView's Geolocation column merge.
const GEO_DATA_TYPE = 6;

const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
};

const escapeCsv = (value: string) => {
    if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
    return value;
};

const StructureView = ({ tableFields }: { tableFields: TableField[] | undefined }) => {
    const { t } = useTranslation();

    if (!tableFields || tableFields.length === 0) return null;

    const dataTypeLabel = (dataType: number) => {
        switch (dataType) {
            case 2:
                return t("structure.typeText");
            case 3:
                return t("structure.typeString");
            case 4:
                return t("structure.typeNumber");
            case GEO_DATA_TYPE:
                return t("table.geolocation");
            case 5:
                return t("structure.typeReference");
            default:
                return String(dataType);
        }
    };

    const columns = [
        { key: "seq", label: t("structure.sequence") },
        { key: "code", label: t("structure.code") },
        { key: "type", label: t("structure.dataType") },
        { key: "uzLatin", label: t("structure.nameUzLatin") },
        { key: "uzCyr", label: t("structure.nameUzCyrillic") },
        { key: "ru", label: t("structure.nameRu") },
        { key: "en", label: t("structure.nameEn") },
    ] as const;

    const rows = tableFields.map((field, i) => ({
        seq: String(i + 1),
        code: field.name,
        type: dataTypeLabel(field.dataType),
        uzLatin: field.text.uzbText ?? "",
        uzCyr: field.text.uzbKrText ?? "",
        ru: field.text.rusText ?? "",
        en: field.text.engText ?? "",
    }));

    const handleExport = (format: "json" | "csv") => {
        const headers = columns.map((c) => c.label);
        if (format === "csv") {
            const lines = [
                headers.map(escapeCsv).join(","),
                ...rows.map((r) => columns.map((c) => escapeCsv(r[c.key])).join(",")),
            ];
            downloadFile("structure.csv", lines.join("\n"), "text/csv;charset=utf-8");
        } else {
            const data = rows.map((r) => Object.fromEntries(columns.map((c) => [c.label, r[c.key]])));
            downloadFile("structure.json", JSON.stringify(data, null, 2), "application/json");
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-md mt-6 overflow-hidden border border-black/5">
            <div className="flex items-center justify-end gap-3 px-5 py-4 border-b border-black/5">
                <p className="text-subtitle-3 text-text-primary">{t("structure.downloadDataset")}</p>
                <div className="flex items-center gap-2">
                    {(["json", "csv"] as const).map((format) => (
                        <button
                            key={format}
                            type="button"
                            onClick={() => handleExport(format)}
                            className="text-xs font-semibold uppercase px-3 py-3 rounded bg-primary text-white hover:bg-primary transition-colors cursor-pointer"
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
                                    key={col.key}
                                    className="p-3 text-xs text-white font-semibold uppercase tracking-wide break-words border-r border-white/10 last:border-r-0 max-w-[180px]"
                                >
                                    {col.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {rows.map((row, i) => (
                            <tr key={row.code + i} className={i % 2 === 1 ? "bg-bg-gray" : "bg-white"}>
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        className="p-3 text-body-3 align-top whitespace-pre-line break-words max-w-[180px]"
                                    >
                                        {row[col.key]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StructureView;
