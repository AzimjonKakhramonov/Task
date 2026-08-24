import { useTranslation } from "react-i18next";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import Container from "../components/shared/Container";
import DatasetBrowser from "../components/ui/DatasetBrowser";

const Downloads = () => {
  const { t } = useTranslation();

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("statistics.title"), to: "/statistics" },
    { label: t("home.downloadedTitle"), to: undefined },
  ]);
  useDocumentTitle(t("home.downloadedTitle"));

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <Breadcrumbs />
        <DatasetBrowser title={t("home.downloadedTitle")} sidebarTitle={t("common.spheres")} orderType={2} />
      </Container>
    </div>
  );
};

export default Downloads;
