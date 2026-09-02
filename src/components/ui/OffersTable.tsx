import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FiExternalLink } from "react-icons/fi";
import type { Offer } from "../../types/data";
import { useLocalizedText } from "../../utils";
import EmptyState from "../shared/EmptyState";

interface OffersTableProps {
  offers: Offer[];
}

const formatOfferDate = (iso: string): string => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("day")}-${get("month")}-${get("year")} ${get("hour")}:${get("minute")}`;
};

const OffersTable = ({ offers }: OffersTableProps) => {
  const { t } = useTranslation();
  const { getLocalizedText } = useLocalizedText();
  const navigate = useNavigate();

  if (offers.length === 0) {
    return <EmptyState message={t("offers.notFound")} />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="bg-gradient-field text-white  text-left">
            <th className="px-4 py-3 rounded-tl-xl font-medium w-12 border-r border-gray-200">{t("offers.colNumber")}</th>
            <th className="px-4 py-3 font-medium  border-r border-gray-100">{t("offers.colName")}</th>
            <th className="px-4 py-3 font-medium w-[160px]  border-r border-gray-100">{t("offers.colPeriod")}</th>
            <th className="px-4 py-3 font-medium w-[140px]  border-r border-gray-100">{t("offers.colVotes")}</th>
            <th className="px-4 py-3 rounded-tr-xl font-medium w-[220px]">{t("offers.colStatus")}</th>
          </tr>
        </thead>
        <tbody>
          {offers.map((offer, idx) => {
            const title = getLocalizedText(offer.text);
            const orgName = getLocalizedText(offer.orgName);
            const isAnnounced = offer.statusId === 7 && !!offer.structId;

            return (
              <tr
                key={offer.id}
                className={`border-b border-gray-200 ${idx % 2 === 1 ? "bg-[#F6FAFF]" : ""}`}
              >
                <td className="px-4 py-5 text-center align-middle text-black/40 border-r border-gray-200">
                  {idx + 1}
                </td>

                <td className="px-4 py-5 align-middle border-r border-gray-200">
                  {title && <p className="text-primary text-lg font-medium mb-2 leading-snug">{title}</p>}
                  {orgName && (
                    <p className="text-black text- font-medium leading-snug bg-bg-gray inline-block px-3 py-2 rounded-lg border-gray-400/30">
                      <span className="text-[#0f6b84] text-sx font-semibold">{t("offers.provider")}</span> {orgName}
                    </p>
                  )}
                </td>

                <td className="px-4 py-5 text-center align-middle text-black/60 whitespace-nowrap border-r border-gray-200">
                  {formatOfferDate(offer.createDate)}
                </td>

                <td className="px-4 py-5 text-center align-middle border-r border-gray-200">
                  <span className="inline-block max-w-[67px] w-full  flex justify-center bg-primary-light/10 text-primary-dark font-medium rounded-full  py-1 border border-gray-400/30">
                    {offer.counter}
                  </span>
                </td>

                <td className="px-4 py-5 text-center align-middle">
                  {isAnnounced ? (
                    <button
                      onClick={() => navigate(`/data/${offer.structId}`)}
                      className="inline-flex items-center gap-2 border border-primary text-primary rounded-md px-3 py-2 hover:bg-bg-primary transition-colors"
                    >
                      {t("offers.statusAnnounced")}
                      <FiExternalLink className="shrink-0" />
                    </button>
                  ) : (
                    <span className="inline-block border-l-4 border-warning bg-bg-warning text-warning-dark rounded-r-md px-3 py-2">
                      {t("offers.statusNotEnoughVotes")}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default OffersTable;
