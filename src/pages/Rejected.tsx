import { useTranslation } from "react-i18next";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import Container from "../components/shared/Container";
import DatasetBrowser from "../components/ui/DatasetBrowser";

const Rejected = () => {
  const { t } = useTranslation();

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("statistics.title"), to: "/statistics" },
    { label: t("statistics.rejectedTitle"), to: undefined },
  ]);
  useDocumentTitle(t("statistics.rejectedTitle"));

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <Breadcrumbs />
        <DatasetBrowser title={t("statistics.rejectedTitle")} sidebarTitle={t("common.spheres")} statusId={5} />
      </Container>
    </div>
  );
};

export default Rejected;
