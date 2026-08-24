import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { Offer } from "../../types/data";
import OffersTable from "./OffersTable";

interface PopularOffersTableProps {
  offers: Offer[];
}

const PopularOffersTable = ({ offers }: PopularOffersTableProps) => {
  const { t } = useTranslation();

  return (
    <div className="mt-20">
      <div className="flex items-center justify-between mb-5 px-2 sm:px-0">
        <p className="text-xl sm:text-2xl font-semibold text-text-primary">{t("offers.title")} *</p>
        <Link to="/offers" className="text-primary text-sm shrink-0 hover:underline">
          {t("offers.allOffers")}
        </Link>
      </div>
      <div className="bg-white rounded-xl ">
        <OffersTable offers={offers} />
      </div>
    </div>
  );
};

export default PopularOffersTable;
