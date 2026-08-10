import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { FaCaretDown } from "react-icons/fa";

type Language = {
  code: string;
  name: string;
  flag: string;
}

const LANGUAGES: Language[] = [
  { code: "uz", name: "O'zbekcha", flag: "🇺🇿" },
  { code: "ru", name: "Русский", flag: "🇷🇺" },
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "uzkr", name: "Ўзбекча", flag: "🇺🇿" },
];

const LanguageDropdown = () => {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState<boolean>(false);



  const selectedLang = useMemo(() => {
    return LANGUAGES.find((lang) => lang.code === i18n.language)?.name || "O'zbekcha"
  }, [i18n.language])

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleLanguageChange = (langCode: string): void => {
    i18n.changeLanguage(langCode);
    localStorage.setItem("language", langCode);
    setIsOpen(false);
  };





  return (
    <div className="relative  z-[999] flex flex-col items-center">
      <button
        onClick={() => toggleDropdown()}
        className="py-2 px-3  flex  items-center justify-center gap-1 bg-gray-300/6  rounded-xl border border-gray-400/30"
      >
        <p className="text-md text-white font-normal"> {selectedLang}</p>
        <FaCaretDown />
      </button>

      <div
        className={`
      absolute top-full 
      
      bg-primary-dark/90 px-2 py-2  rounded-xl
      transition-all duration-300 ease-out
      origin-top
      ${isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
          }
    `}
      >
        <ul className="flex flex-col justify-center ">
          {LANGUAGES.map((item) => (
            <button
              onClick={() => handleLanguageChange(item.code)}
              key={item.code}
              className="text-white text-md px-4 py-2 flex-1 hover:bg-gray-300/10   rounded-xl  transition-colors duration-300 hover:border-gray-400/30"
            >
              {item.name}
            </button>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default LanguageDropdown;
