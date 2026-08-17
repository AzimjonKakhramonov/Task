export const downloadFile = (filename: string, content: string, mime: string) => {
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

export const escapeCsv = (value: string) => {
    if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
    return value;
};

export const escapeXml = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const xmlTagName = (label: string) => {
    const cleaned = label.trim().replace(/[^a-zA-Z0-9_]+/g, "_").replace(/^_+|_+$/g, "");
    return /^[a-zA-Z]/.test(cleaned) ? cleaned || "field" : `_${cleaned || "field"}`;
};

export const exportRowsAsCsv = (filename: string, headers: string[], rows: string[][]) => {
    const lines = [headers.map(escapeCsv).join(","), ...rows.map((r) => r.map(escapeCsv).join(","))];
    downloadFile(filename, lines.join("\n"), "text/csv;charset=utf-8");
};

export const exportRowsAsJson = (filename: string, headers: string[], rows: string[][]) => {
    const data = rows.map((r) => Object.fromEntries(r.map((value, i) => [headers[i], value])));
    downloadFile(filename, JSON.stringify(data, null, 2), "application/json");
};

export const exportRowsAsXml = (filename: string, headers: string[], rows: string[][]) => {
    const tags = headers.map(xmlTagName);
    const body = rows
        .map(
            (r) =>
                `  <row>\n${r.map((value, i) => `    <${tags[i]}>${escapeXml(value)}</${tags[i]}>`).join("\n")}\n  </row>`
        )
        .join("\n");
    downloadFile(filename, `<?xml version="1.0" encoding="UTF-8"?>\n<table>\n${body}\n</table>`, "application/xml");
};
