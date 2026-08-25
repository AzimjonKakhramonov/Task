import { useState } from "react";
import { Mail, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import Container from "../components/shared/Container";
import StatusPage from "../components/shared/StatusPage";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const Newsletter = () => {
  const { t } = useTranslation();
  useDocumentTitle(t("newsletter.title"));

  const [vacancies, setVacancies] = useState(false);
  const [news, setNews] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div className="bg-bg-gray flex-1 min-h-screen">
      <Container>
        <StatusPage icon={<Mail size={96} strokeWidth={1.25} />} title={t("newsletter.title")}>
          <div className="flex flex-wrap items-center justify-center gap-6 mt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={vacancies}
                onChange={(e) => {
                  setVacancies(e.target.checked);
                  setSaved(false);
                }}
                className="h-5 w-5 rounded border-gray-300 text-primary outline-none"
              />
              <span className="text-black/80">{t("newsletter.vacancies")}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={news}
                onChange={(e) => {
                  setNews(e.target.checked);
                  setSaved(false);
                }}
                className="h-5 w-5 rounded border-gray-300 text-primary outline-none"
              />
              <span className="text-black/80">{t("newsletter.news")}</span>
            </label>
            <button
              type="button"
              onClick={() => setSaved(true)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-white bg-primary hover:opacity-90 transition-opacity"
            >
              {saved ? t("newsletter.saved") : t("newsletter.save")}
              <Check size={18} />
            </button>
          </div>
        </StatusPage>
      </Container>
    </div>
  );
};

export default Newsletter;
