import { useState, useMemo } from "react";
import BodyContainer from "../shared/BodyContainer";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom"; // Added for navigation
import { IoMdClose } from "react-icons/io";
import type { Stats } from "../../types/data"
import type { FilterKey, FilterConfig, FilterOptions } from "../../types/filters";
import { initialFilterOptions } from "../../types/filters";

const FILTER_KEYS: FilterKey[] = ["id", "name", "org", "keyword"];
type StatLabelKey = "tableCount" | "orgCount" | "downloadCount" | "webServiceCount";

interface SearchInputProps {
  stats: Stats
}


 
const SearchInput = ({ stats }: SearchInputProps) => {
  const [inputValue, setInputValue] = useState<string>("");
  const [checkboxValue, setCheckboxValue] = useState<FilterOptions>(initialFilterOptions);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [inputError, setInputError] = useState<string>("");


  const navigate = useNavigate();
  const { t } = useTranslation();
  console.log("CHECKBOX", checkboxValue);

  const filters = useMemo<FilterConfig[]>(() => [
    { key: "id", label: t("common.dataId") || "Dataset's ID" },
    { key: "name", label: t("common.name") || "Name" },
    { key: "org", label: t("common.organization") || "Organization" },
    { key: "keyword", label: t("common.keyword") || "Key Word" },
  ], [t])

  const statsLabels = useMemo(() => ({
    tableCount: t("common.dataSets") + " -",
    orgCount: t("common.organizations") + " -",
    downloadCount: t("common.downloads") + " -",
    webServiceCount: t("common.webservice") + " -",
  }), [t])




  const filteredItems = useMemo<[StatLabelKey, number][]>(() => {
    const allowedKeys = Object.keys(statsLabels) as StatLabelKey[];
    return Object.entries(stats).filter(([key]) => allowedKeys.includes(key as StatLabelKey)) as [StatLabelKey, number][];
  }, [stats, statsLabels]);

  const toggleDropdown = (): void => {
    setIsOpen(!isOpen);
  };


  const handleFind = (): void => {
    if (inputValue.trim() === "") {
      setInputError("Заполните это поле.");
      return;
    }

    const params = new URLSearchParams();
    params.set("search", inputValue);


    FILTER_KEYS.forEach((key) => {
      params.set(key, String(checkboxValue[key]));
    });

    // Navigate to result with full URL
    navigate(`/result?${params.toString()}`);
  };


  return (
    <div>
      <BodyContainer>
        <div className="flex flex-col items-center gap-8 mb-10 mt-15 px-4  ">
          {/* Title - responsive text size */}
          <p className="text-h5 text-gray-800  text-center ">{t("common.introduction")}</p>

          {/* Search bar - responsive width */}
          <div className="flex relative w-full max-w-[1065px]  ">
            <div className="flex-1 relative">
              <input
                className={` w-full max-w-[1065px] h-12 bg-white/80 pl-4 pr-2 text-black rounded-l-md border border-white
        ${inputError ? "border-red-500" : "border-gray-300"}`}
                type="text"
                value={inputValue}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setInputValue(e.target.value);
                  setInputError(""); // ← clear error while typing
                }}
                placeholder={t("common.search")}
                required
              />
              {/* Error message appears below the input */}
              {inputError && (
                <p className="text-red-500 text-sm mt-1.5 pl-4 absolute">
                  Заполните это поле.
                </p>
              )}
            </div>

            <button
              onClick={() => toggleDropdown()}
              className=" hidden sm:flex flex items-center px-1  h-12  bg-white/80  border-l border-gray-300 hover:bg-gray-50 transition-colors "
            >
              <img src="./filter1.png" alt="Filter" className="w-8 h-8 " />
            </button>
            <div
              className={` hidden sm:flex bg-bg-paper absolute w-full flex justify-between flex-1 top-14  rounded-lg transition-all duration-300 ease-out origin-top 
                  ${isOpen
                  ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                }`}
            >
              <div className="flex items-center flex-wrap  gap-20 p-6  ">
                {filters.map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-2">
                    <input
                      className="scale-150"
                      type="checkbox"
                      checked={checkboxValue[key]}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const checked = e.target.checked;

                        setCheckboxValue((prev) => ({
                          ...prev,
                          [key]: checked,
                        }));
                      }}
                    />
                    {label}
                  </label>
                ))}

              </div>
              <div className="button div">
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-black/40  "
                >
                  <IoMdClose />
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                handleFind();
              }}
              className="bg-gradient-pink opacity-90 px-6 duration-300 md:px-10 h-12 font-semibold text-white rounded-r-xl 0   "
            >
              {t("common.find")}
            </button>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap justify-center lg:gap-5 items-center w-full max-w-5xl gap-3 lg:gap-4">
            {filteredItems.map(([key, values], index) => {
              const cssVars = [
                "var(--color-primary)",
                "var(--color-secondary-dark)",
              ];
              const color = cssVars[index % cssVars.length];

              return (
                <div key={key} className="flex items-center bg-white/80 px-3 lg:px-4 py-2 lg:py-3 rounded-xl">
                  <p className="text-lg font-medium whitespace-nowrap text-gray-700">
                    {statsLabels[key]}
                  </p>
                  <p
                    className="ml-1 text-lg font-medium whitespace-nowrap"
                    style={{ color: color }}
                  >
                    {typeof values === "object" ? JSON.stringify(values) : values}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </BodyContainer>
    </div>
  );
};


export default SearchInput;