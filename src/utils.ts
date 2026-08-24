
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import type { LocalizedField } from "./types/data";

const LANG_MAP: Record<string, keyof LocalizedField> = {
  en: "engText",
  ru: "rusText",
  uz: "uzbText",
  uzkr: "uzbKrText"
};


export const useLocalizedText = () => {
  const { i18n } = useTranslation();

  const getLocalizedText = useCallback((textObj: LocalizedField | null | undefined): string => {
    if (!textObj) return "";



    const key = LANG_MAP[i18n.language] || "rusText";
    return textObj[key] || textObj.rusText || "";
  }, [i18n.language])

  return { getLocalizedText };
};

export const triggerDownload = (url: string, filename?: string) => {
  const a = document.createElement("a");
  a.href = url;
  a.rel = "noopener";
  if (filename) a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
};
