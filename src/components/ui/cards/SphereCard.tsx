import { useMemo } from "react"; // Added useState for separate array
import { Link } from "react-router-dom";
import { useLocalizedText } from "../../../utils";
import { useNavigate } from "react-router-dom";
import type { Sphere, LocalizedField } from "../../../types/data";

interface SphereCardProps {
  info: Sphere[]
}

const SphereCard = ({ info }: SphereCardProps) => {
  const { getLocalizedText } = useLocalizedText();
  const navigate = useNavigate(); // Added for navigating to results


  const modifiedInfo = useMemo((): Sphere[] => {
    if (info.length <= 19) return info ?? []
    return [...info.slice(0, 19), ...info.slice(20)]
  }, [info])

  const specialItem = useMemo((): (Sphere & { title: LocalizedField }) | null => {
    if (!info || info.length <= 19) return null;
    return {
      ...info[19],
      title: {
        uzbText: "Orol bo`yi mintaqasi",
        uzbKrText: "Орол бўйи минтақаси",
        rusText: "Регион Приаралья",
        engText: "Aral sea region",
      },
    };
  }, [info]);

  return (
    <div className="w-full px-4 sm:px-0">
      <div className="grid w-full 2xl:grid-cols-5 xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-3">
        {modifiedInfo.map((item) => (
          <div key={item.guidId}
            onClick={() => {
              navigate(`/spheredatasets/${item.guidId}`, {
                state: { totalCount: item.structCount },
              });
            }}
            className="bg-gradient-sphere relative  overflow-hidden py-1 px-3 w-full max-w-[250px] h-[130px] gap-8 flex flex-col rounded-xl border-1 border-gray-200 transition-transform duration-300 hover:scale-105"
          >
            <div className="flex items-center justify-between">
              <span className="text-lg text-white hover:text-gray-300 transition-[0.3s] line-clamp-2">
                {getLocalizedText(item.title)}
              </span>
              <img
                className="w-8 h-8 mt-[10px] mr-[10px] object-contain brightness-0 invert"
                src={"https://data.egov.uz/files/sphere/" + item.image}
                alt={item.title?.rusText || "icon"}
              />
            </div>
            <p className="text-white text-2xl font-normal">
              {item.structCount}
            </p>
            <div className="absolute -bottom-14 -right-12 w-24 h-24 bg-white/6 rounded-full  ">

            </div>
          </div>
        ))}

        {/* Iterate the special (modified) item separately - append at the end or wherever */}
        {specialItem && (
          <Link
            to={`/spheredatasets/${specialItem.guidId}`}
            key={specialItem.guidId}
          >
            <div className="bg-gradient-sphere relative  overflow-hidden py-1 px-3 max-w-[250px] h-[130px] gap-8 flex flex-col rounded-xl border-1 border-gray-200 transition-transform duration-300 hover:scale-105">
              <div className="flex items-center justify-between">
                <span className="text-lg text-white hover:text-gray-300 transition-[0.3s] line-clamp-2">
                  {getLocalizedText(specialItem.title)}
                </span>
                <img
                  className="w-10 h-10 mt-[10px] mr-[10px] object-contain brightness-0 invert"
                  src={"https://data.egov.uz/_nuxt/img/boat.7e8fd13.svg" + ""}
                  alt={specialItem.title?.rusText || "icon"}
                />
              </div>
              <p className="text-white text-2xl font-normal">
                {specialItem.structCount}
              </p>
              <div className="absolute -bottom-14 -right-12 w-24 h-24 bg-white/6 rounded-full  ">

              </div>
            </div>
          </Link>
        )}
      </div>
    </div>
  );
};

export default SphereCard;