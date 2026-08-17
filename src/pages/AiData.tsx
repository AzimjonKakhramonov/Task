import { useTranslation } from "react-i18next";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import Container from "../components/shared/Container";
import DatasetBrowser from "../components/ui/DatasetBrowser";

const AiData = () => {
  const { t } = useTranslation();

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("nav.aiData"), to: undefined },
  ]);
  useDocumentTitle(t("nav.aiData"));

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <Breadcrumbs />
        <DatasetBrowser title={t("nav.aiData")} sidebarTitle={t("common.spheres")} isAi />
      </Container>
    </div>
  );
};

export default AiData;
