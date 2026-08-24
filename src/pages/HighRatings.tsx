import { useTranslation } from "react-i18next";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import Container from "../components/shared/Container";
import DatasetBrowser from "../components/ui/DatasetBrowser";

const HighRatings = () => {
  const { t } = useTranslation();

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("statistics.title"), to: "/statistics" },
    { label: t("statistics.topRatedTitle"), to: undefined },
  ]);
  useDocumentTitle(t("statistics.topRatedTitle"));

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <Breadcrumbs />
        <DatasetBrowser title={t("statistics.topRatedTitle")} sidebarTitle={t("common.spheres")} orderType={3} />
      </Container>
    </div>
  );
};

export default HighRatings;
