import type { DownloadFormat } from "../../api/dataApi";

const ALL_FORMATS: DownloadFormat[] = ["xml", "csv", "json", "xls", "rdf"];
const FORMAT_OPACITY: Record<DownloadFormat, number> = { xml: 1, csv: 0.9, json: 0.8, xls: 0.6, rdf: 0.5 };

interface DownloadFormatChipsProps {
  formats?: DownloadFormat[];
  onSelect: (format: DownloadFormat) => void;
}

// The row of xml/csv/json/xls/rdf chips shown wherever a dataset can be downloaded
// (card previews, passport tab, table tab, search results, version history) — identical
// everywhere it appears; only the version-history row uses a narrower `formats` subset
// (no rdf there, confirmed against the live site).
const DownloadFormatChips = ({ formats = ALL_FORMATS, onSelect }: DownloadFormatChipsProps) => (
  <div className="flex items-center flex-wrap gap-1.5">
    {formats.map((format) => (
      <span
        key={format}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(format);
        }}
        style={{ opacity: FORMAT_OPACITY[format] }}
        className="bg-primary text-white text-xs font-normal px-2.5 py-3 rounded uppercase cursor-pointer hover:bg-primary-dark transition-colors"
      >
        {format}
      </span>
    ))}
  </div>
);

export default DownloadFormatChips;
