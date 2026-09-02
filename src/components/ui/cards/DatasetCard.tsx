import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FiMapPin, FiGlobe, FiEye } from "react-icons/fi";
import type { CardItem } from "../../../types/data";
import { useLocalizedText, triggerDownload } from "../../../utils";
import { getDownloadUrl, type DownloadFormat } from "../../../api/dataApi";
import DownloadPurposeModal from "../DownloadPurposeModal";
import DownloadFormatChips from "../DownloadFormatChips";
import { useRecentlyViewed } from "../../../hooks/useRecentlyViewed";
import { GoStar } from "react-icons/go";
import { GoStarFill } from "react-icons/go";

const AiIcon = () => (
  <svg viewBox="0 0 16 17" className="h-3 w-3" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M13.9048 9.76255C13.3232 9.76255 12.7966 9.99073 12.4176 10.3579L11.0973 9.63077C11.1431 9.42664 11.1674 9.21503 11.1674 8.99805V8.00195C11.1674 7.78497 11.1431 7.57336 11.0973 7.36923L12.4208 6.64032C12.8001 7.00951 13.3281 7.23914 13.9115 7.23914C15.0631 7.23914 16 6.34544 16 5.24694C16 4.14845 15.0631 3.25475 13.9115 3.25475C12.76 3.25475 11.8231 4.14845 11.8231 5.24694C11.8231 5.43069 11.8499 5.60853 11.8989 5.7776L10.7067 6.43419C10.2367 5.69848 9.44641 5.16865 8.52207 5.02176V3.92134C9.4218 3.69961 10.0884 2.91877 10.0884 1.9922C10.0884 0.893699 9.15152 0 7.99996 0C6.8484 0 5.91153 0.893699 5.91153 1.9922C5.91153 2.91877 6.57812 3.69964 7.47785 3.92134V5.02176C6.55352 5.16865 5.76322 5.69848 5.29319 6.43419L4.10101 5.7776C4.15005 5.60853 4.17682 5.43072 4.17682 5.24694C4.17682 4.14845 3.23995 3.25475 2.08839 3.25475C0.93683 3.25475 -3.8147e-05 4.14845 -3.8147e-05 5.24694C-3.8147e-05 6.34544 0.93683 7.23914 2.08839 7.23914C2.67179 7.23914 3.19978 7.00951 3.57907 6.64032L4.90258 7.36923C4.85681 7.57336 4.83251 7.78497 4.83251 8.00195V8.99805C4.83251 9.21503 4.85681 9.42664 4.90258 9.63077L3.58235 10.3579C3.2033 9.99073 2.67673 9.76255 2.09514 9.76255C0.943583 9.76255 0.00671444 10.6563 0.00671444 11.7547C0.00671444 12.8532 0.943583 13.7469 2.09514 13.7469C3.2467 13.7469 4.18357 12.8532 4.18357 11.7547C4.18357 11.5693 4.15628 11.3899 4.10637 11.2194L5.29319 10.5658C5.76322 11.3015 6.55352 11.8313 7.47785 11.9782V13.0787C6.57812 13.3004 5.91153 14.0812 5.91153 15.0078C5.91153 16.1063 6.8484 17 7.99996 17C9.15152 17 10.0884 16.1063 10.0884 15.0078C10.0884 14.0812 9.4218 13.3004 8.52207 13.0787V11.9782C9.44641 11.8313 10.2367 11.3015 10.7067 10.5658L11.8936 11.2194C11.8436 11.3899 11.8164 11.5693 11.8164 11.7547C11.8164 12.8532 12.7532 13.7469 13.9048 13.7469C15.0563 13.7469 15.9932 12.8532 15.9932 11.7547C15.9932 10.6563 15.0563 9.76255 13.9048 9.76255ZM13.9115 4.25081C14.4873 4.25081 14.9557 4.69766 14.9557 5.24691C14.9557 5.79616 14.4873 6.24301 13.9115 6.24301C13.3358 6.24301 12.8673 5.79616 12.8673 5.24691C12.8673 4.69766 13.3358 4.25081 13.9115 4.25081ZM2.08839 6.24301C1.51261 6.24301 1.04418 5.79616 1.04418 5.24691C1.04418 4.69766 1.51261 4.25081 2.08839 4.25081C2.66417 4.25081 3.1326 4.69766 3.1326 5.24691C3.1326 5.79616 2.66417 6.24301 2.08839 6.24301ZM2.09514 12.7508C1.51936 12.7508 1.05093 12.304 1.05093 11.7547C1.05093 11.2055 1.51936 10.7587 2.09514 10.7587C2.67092 10.7587 3.13936 11.2055 3.13936 11.7547C3.13936 12.304 2.67092 12.7508 2.09514 12.7508ZM6.95575 1.99216C6.95575 1.44291 7.42418 0.996064 7.99996 0.996064C8.57574 0.996064 9.04418 1.44291 9.04418 1.99216C9.04418 2.54141 8.57574 2.98826 7.99996 2.98826C7.42418 2.98826 6.95575 2.54141 6.95575 1.99216ZM5.87673 8.99805V8.00195C5.87673 7.05695 6.55874 6.2612 7.47785 6.03868V10.9613C6.55874 10.7388 5.87673 9.94305 5.87673 8.99805ZM9.04418 15.0078C9.04418 15.5571 8.57574 16.0039 7.99996 16.0039C7.42418 16.0039 6.95575 15.5571 6.95575 15.0078C6.95575 14.4586 7.42418 14.0117 7.99996 14.0117C8.57574 14.0117 9.04418 14.4586 9.04418 15.0078ZM10.1232 8.99805C10.1232 9.94305 9.44118 10.7388 8.52207 10.9613V6.03868C9.44118 6.2612 10.1232 7.05695 10.1232 8.00195V8.99805ZM13.9048 12.7508C13.329 12.7508 12.8606 12.304 12.8606 11.7547C12.8606 11.2055 13.329 10.7587 13.9048 10.7587C14.4806 10.7587 14.949 11.2055 14.949 11.7547C14.949 12.304 14.4806 12.7508 13.9048 12.7508Z" />
  </svg>
)

interface DatasetCardProps {
  item: CardItem;
  // shown in place of the star rating on hover, matching data.egov.uz's Monitoring list tabs
  monitoringStatus?: "updated" | "outdated";
  className?: string;
  style?: React.CSSProperties;
}

const formatDMY = (iso?: string): string => {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-");
  if (!y || !m || !d) return "";
  return `${d}-${m}-${y}`;
};

const DatasetCard = ({ item, monitoringStatus, className = "", style }: DatasetCardProps) => {
  const navigate = useNavigate();
  const { i18n, t } = useTranslation();
  const { getLocalizedText } = useLocalizedText();
  const [pendingFormat, setPendingFormat] = useState<DownloadFormat | null>(null);
  const { viewedIds } = useRecentlyViewed();
  const isViewed = viewedIds.has(item.structId);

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
      style={style}
      className={`group bg-white rounded-xl p-5 cursor-pointer hover:shadow-2xl hover:shadow-primary/20 duration-300 ${className}`.trim()}
    >
      <div className="flex items-center justify-between gap-4 mb-2">
        <span className="flex items-center gap-1.5 text-black/40 text-sm">
          {isViewed && <FiEye title={t("common.viewed")} />}
          {formatDMY(item.updateDate)}
        </span>
        <div className="relative shrink-0">
          {monitoringStatus && (
            <span
              className={`absolute inset-0 flex items-center justify-end whitespace-nowrap text-lg font-normal opacity-0 group-hover:opacity-100 transition-opacity ${
                monitoringStatus === "updated" ? "text-accent" : "text-secondary-dark"
              }`}
            >
              {t(monitoringStatus === "updated" ? "monitoring.colUpdated" : "monitoring.colOld")}: {formatDMY(item.updateDate)}
            </span>
          )}
          <div className={`flex items-center gap-0.5 ${monitoringStatus ? "group-hover:opacity-0 transition-opacity" : ""}`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <span className="text-xl" key={star} >
                {star <= filledStars ? <GoStarFill className="text-primary-light" /> : <GoStar className="text-primary-light" />}
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="text-black text-body-1 font-medium leading-snug mb-1">
        {getLocalizedText(item.dataName)}
      </p>
      <p className="text-primary-dark/60 text-body-2 mb-3">{getLocalizedText(item.orgName)}</p>

      <div className="flex items-center flex-wrap gap-2 mb-3">
        <span className="font-semibold text-body-1 text-black">{item.name}</span>
        {hasGeo && (
          <span className="bg-gradient-geo inline-flex items-center gap-4 text-white text-sm font-medium px-2.5 py-1 rounded-full">
            <FiMapPin /> GEO
          </span>
        )}
        {item.isAi && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/ai-data");
            }}
            className="bg-gradient-ai inline-flex items-center gap-4 text-white text-sm font-medium px-2.5 py-1 rounded-full cursor-pointer hover:brightness-110 transition-[filter]"
          >
            <AiIcon  /> <p>AI</p>
          </button>
        )}
        {item.hasAi && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/web-data");
            }}
            className="bg-gradient-web inline-flex items-center gap-4 text-white text-sm font-medium px-2.5 py-1 rounded-full cursor-pointer hover:brightness-110 transition-[filter]"
          >
            <FiGlobe /> WEB
          </button>
        )}
      </div>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="bg-accent/70 text-lg text-white text-sm px-3 py-0.5 rounded-md">
          {getLocalizedText(item.sphereName)}
        </span>
        {hasFormats && <DownloadFormatChips onSelect={setPendingFormat} />}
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
