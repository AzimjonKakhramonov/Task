import React, { useState } from "react";
import { BiGlassesAlt } from "react-icons/bi"; // Install react-icons if not already: npm install react-icons
import { useAccessibility } from "../../context/AccesebilityContext"; // Adjust path
import { useTranslation } from "react-i18next"; // Assuming you have i18n setup
import { IoMdClose } from "react-icons/io";



const AccessibilityControls = () => {
  const { fontSize, setFontSize, colorMode, setColorMode } = useAccessibility();
  const { t } = useTranslation(); // For translations—adjust keys or remove if no i18n

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [tempFontSize, setTempFontSize] = useState(fontSize); // Temp for preview
  const [tempColorMode, setTempColorMode] = useState(colorMode); // Temp for preview

  const handleReset = () => {
    setFontSize(16);
    setColorMode("normal");
    setTempFontSize(16);      // ← add
    setTempColorMode("normal"); // ← add
    setIsOpen(false);
  };

  const handleSave = () => {
    setFontSize(tempFontSize); // Apply to global
    setColorMode(tempColorMode);
    setIsOpen(false); // Close popover
  };

  return (
    <div className="">
      <button
        className="relative flex items-center justify-center shrink-0 bg-gray-300/6 p-2 rounded-[999px] border border-gray-400/30"
        onClick={() => {
          if (!isOpen) {
            setTempFontSize(fontSize);
            setTempColorMode(colorMode);
          }
          setIsOpen(!isOpen);
        }}
      >
        <img width={"24px"} className="shrink-0" src="/glasses.svg" alt="" />
      </button>

      <div
        className={`fixed inset-0 z-[998] bg-black/50 transition-opacity duration-300
          ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}
        `}
        onClick={() => setIsOpen(false)}
      />

      <div
        className={`fixed inset-x-0 top-5/13 z-[999] flex justify-center transition-all duration-300
  ${isOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}
  `}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[var(--color-bg-paper)] rounded-md shadow-25 p-8">
          {/* Color mode buttons */}
          <div className="flex flex-col gap-3 items-start justify-center w-[410px] h-[210px]">
            <div className="flex w-full justify-between ">
              <h3 className="text-h6 text-[var(--color-text-primary)]">
                {t("common.changeView") || "Изменить вид"}{" "}
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-black/40 text-h5"
              >
                <IoMdClose />
              </button>
            </div>

            <div className="flex items-center  justify-between w-full ">
              <p className="text-body-3 text-[var(--color-text-secondary)]">
                {" "}
                {t("common.changeViewLabel") || "Изменить вид:"}
              </p>
              <div className="flex gap-5">
                <button
                  onClick={() => setTempColorMode("normal")}
                  className={`w-14 h-14 border-2 flex items-center justify-center bg-[var(--color-primary-light)] ${
                    tempColorMode === "normal" ? "border-[var(--color-primary-dark)] ring-2 ring-offset-2 ring-[var(--color-primary-dark)]" : "border-black"
                  }`}
                >
                  <span className="text-[var(--color-white)]  text-4xl">A</span>
                </button>
                <button
                  onClick={() => setTempColorMode("high-contrast")}
                  className={`w-14 h-14 border-2 flex items-center justify-center bg-gray-800 ${
                    tempColorMode === "high-contrast" ? "border-[var(--color-primary-dark)] ring-2 ring-offset-2 ring-[var(--color-primary-dark)]" : "border-black"
                  }`}
                >
                  <span className="text-[var(--color-white)]  text-4xl">A</span>
                </button>
                <button
                  onClick={() => setTempColorMode("colorblind")}
                  className={`w-14 h-14 border-2 flex items-center justify-center bg-gray-300 ${
                    tempColorMode === "colorblind" ? "border-[var(--color-primary-dark)] ring-2 ring-offset-2 ring-[var(--color-primary-dark)]" : "border-black"
                  }`}
                >
                  <span className="text-[var(--color-text-primary)] text-4xl">
                    A
                  </span>
                </button>
              </div>
            </div>

            {/* Font slider */}
            <div className="flex items-center  justify-between w-full ">
              <label className="text-body-3 text-[var(--color-text-secondary)]">
                {t("common.font") || "Шрифт:"}
              </label>
              <div className="flex items-center gap-5 ">
                <input
                  type="range"
                  min="14"
                  max="18"
                  step="1"
                  value={tempFontSize}
                  onChange={(e) => setTempFontSize(Number(e.target.value))}
                  className="accent-[var(--color-error)] outline-none"
                />

                <span className="text-gray-800 text-3xl">{tempFontSize}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 w-full">
              <button
                onClick={handleReset}
                className="  px-4 py-1 bg-transparent border-2  border-primary text-primary text-lg font-semibold rounded  "
              >
                {t("common.reset") || "Вернуться в начальный вид"}
              </button>
              <button
                onClick={handleSave}
                className=" flex-1 px-4 py-1  border-2 border-red-800 bg-[var(--color-secondary-dark)] text-lg font-semibold rounded "
              >
                {t("common.save") || "Сохранить"}
              </button>
            </div>
          </div>

          {/* Bottom buttons */}
        </div>
      </div>
    </div>
  );
};

export default AccessibilityControls;
