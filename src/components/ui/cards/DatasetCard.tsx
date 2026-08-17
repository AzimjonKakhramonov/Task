import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FiMapPin, FiGlobe } from "react-icons/fi";
import { RiSparklingFill } from "react-icons/ri";
import type { CardItem } from "../../../types/data";
import { useLocalizedText, triggerDownload } from "../../../utils";
import { getDownloadUrl, type DownloadFormat } from "../../../api/dataApi";
import DownloadPurposeModal from "../DownloadPurposeModal";
import { GoStar } from "react-icons/go";
import { GoStarFill } from "react-icons/go";

const FILE_FORMATS: DownloadFormat[] = ["xml", "csv", "json", "xls", "rdf"];
const FILE_FORMAT_OPACITY = [1, 0.9, 0.8, 0.6, 0.5];

interface DatasetCardProps {
  item: CardItem;
}

const formatDMY = (iso?: string): string => {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-");
  if (!y || !m || !d) return "";
  return `${d}-${m}-${y}`;
};

const DatasetCard = ({ item }: DatasetCardProps) => {
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const { getLocalizedText } = useLocalizedText();
  const [pendingFormat, setPendingFormat] = useState<DownloadFormat | null>(null);

  const filledStars = Math.round(item.rating ?? 0);
  const hasGeo = (item.geoType?.length ?? 0) > 0;
  const hasFormats = (item.fullCount ?? 0) > 0;

  const handleConfirmDownload = () => {
    if (!pendingFormat) return;
    triggerDownload(getDownloadUrl(item.structId, pendingFormat, i18n.language));
  };

  return (
    <div
      onClick={() => navigate(`/data/${item.structId}`)}
      className="bg-white rounded-xl p-5 cursor-pointer hover:shadow-2xl hover:shadow-primary/20 duration-300"
    >
      <div className="flex items-center justify-between gap-4 mb-2">
        <span className="text-black/40 text-sm">{formatDMY(item.updateDate)}</span>
        <div className="flex items-center gap-0.5 shrink-0">
          {[1, 2, 3, 4, 5].map((star) => (
            <span className="text-xl" key={star} >
              {star <= filledStars ? <GoStarFill className="text-primary-light" /> : <GoStar className="text-primary-light" />}
            </span>
          ))}
        </div>
      </div>

      <p className="text-black text-body-1 font-medium leading-snug mb-1">
        {getLocalizedText(item.dataName)}
      </p>
      <p className="text-primary-dark/60 text-body-2 mb-3">{getLocalizedText(item.orgName)}</p>

      <div className="flex items-center flex-wrap gap-2 mb-3">
        <span className="font-semibold text-black">{item.name}</span>
        {hasGeo && (
          <span className="inline-flex items-center gap-1 bg-indigo-500 text-white text-xs font-medium px-2.5 py-1 rounded-full">
            <FiMapPin /> GEO
          </span>
        )}
        {item.isAi && (
          <span className="inline-flex items-center gap-1 bg-violet-600 text-white text-xs font-medium px-2.5 py-1 rounded-full">
            <RiSparklingFill /> AI
          </span>
        )}
        {item.hasAi && (
          <span className="inline-flex items-center gap-1 bg-emerald-500 text-white text-xs font-medium px-2.5 py-1 rounded-full">
            <FiGlobe /> WEB
          </span>
        )}
      </div>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="bg-info-light text-white text-sm px-3 py-1 rounded-md">
          {getLocalizedText(item.sphereName)}
        </span>
        {hasFormats && (
          <div className="flex items-center flex-wrap gap-1.5">
            {FILE_FORMATS.map((format, i) => (
              <span
                key={format}
                onClick={(e) => {
                  e.stopPropagation();
                  setPendingFormat(format);
                }}
                style={{ opacity: FILE_FORMAT_OPACITY[i] }}
                className="bg-primary text-white text-xs font-normal px-2.5 py-3 rounded uppercase cursor-pointer"
              >
                {format}
              </span>
            ))}
          </div>
        )}
      </div>

      <DownloadPurposeModal
        open={pendingFormat !== null}
        onClose={() => setPendingFormat(null)}
        onConfirm={handleConfirmDownload}
      />
    </div>
  );
};

export default DatasetCard;
