import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CloudOff } from "lucide-react";
import Container from "../components/shared/Container";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const NotFound = () => {
  const { t } = useTranslation();

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: "404", to: undefined },
  ]);
  useDocumentTitle(t("errorPage.notFoundTitle"));

  return (
    <div className="bg-bg-gray flex-1 min-h-screen">
      <Container>
        <Breadcrumbs />
        <div className="flex flex-col items-center text-center py-16 gap-3">
          <CloudOff className="text-primary-light" size={88} strokeWidth={1.25} />
          <p className="text-h3 font-semibold text-black mt-2">404</p>
          <p className="text-h6">{t("errorPage.notFoundTitle")}</p>
          <p className="text-black/60 max-w-md">{t("errorPage.notFoundMessage")}</p>
          <Link
            to="/"
            className="mt-4 px-8 py-3 rounded-lg font-semibold text-white bg-primary hover:opacity-90 transition-opacity"
          >
            {t("errorPage.goHome")}
          </Link>
        </div>
      </Container>
    </div>
  );
};

export default NotFound;
