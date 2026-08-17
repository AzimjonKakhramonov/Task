import { useNavigate } from "react-router-dom";
import type { CardItem } from "../../../types/data";
import { useLocalizedText } from "../../../utils";
import { useTranslation } from "react-i18next";

interface PopularDataCardProps {
  popular: CardItem[];
}

const PopularDataCard = ({ popular }: PopularDataCardProps ) => {
  const { getLocalizedText } = useLocalizedText();
  const { t } = useTranslation();
 const navigate = useNavigate();

  return (
    <div className="px-4 sm:px-0">
      <p className="text-xl sm:text-2xl font-semibold text-text-primary mb-6 ">
        {t("common.populardata")}
      </p>

      <div  className="flex flex-col gap-3 sm:gap-4">
        {popular.map((item) => (
          <div
            key={item.structId}
           onClick={() => navigate(`/data/${item.structId}`)}
            className="flex flex-col border-t-[1px]  border-t-primary/20 border-r-[1px]  border-r-primary/20 border-b-[1px]  border-b-primary/20 bg-white min-h-[120px] sm:h-50 justify-between p-4 sm:p-6 rounded sm:rounded-lg border-l-4 sm:border-l-8 border-primary/80  hover:shadow-2xl shadow-primary/20  duration-300    "
          >
            <p className=" text-body-1   leading-snug">
              {getLocalizedText(item.dataName) || "NET"}
            </p>

            <p className="text-body-2 text-primary-dark ">
              {getLocalizedText(item.orgName)}
            </p>

            <p className="text-body-3 text-black/40 ">
              {t("common.edited") + (item.lastUpdate?.slice(0, 10) || "")}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PopularDataCard;
