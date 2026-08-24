import { useTranslation } from "react-i18next";
import Container from "./Container";

const ErrorFallback = () => {
  const { t } = useTranslation();

  return (
    <div className="bg-bg-gray flex-1 min-h-screen">
      <Container>
        <div className="flex flex-col items-center text-center py-20 gap-3">
          <p className="text-h5 font-semibold text-black">{t("errorPage.crashTitle")}</p>
          <p className="text-black/60 max-w-md">{t("errorPage.crashMessage")}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 px-8 py-3 rounded-lg font-semibold text-white bg-primary hover:opacity-90 transition-opacity"
          >
            {t("errorPage.reload")}
          </button>
        </div>
      </Container>
    </div>
  );
};

export default ErrorFallback;
