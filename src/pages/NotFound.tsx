import { Construction } from "lucide-react";
import { useTranslation } from "react-i18next";
import Container from "../components/shared/Container";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import StatusPage from "../components/shared/StatusPage";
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
        <StatusPage
          icon={<Construction size={96} strokeWidth={1.25} />}
          title={t("errorPage.notFoundTitle")}
          description={t("errorPage.notFoundMessage")}
          onRetry={() => window.location.reload()}
        />
      </Container>
    </div>
  );
};

export default NotFound;
