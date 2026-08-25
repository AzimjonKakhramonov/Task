import { Construction } from "lucide-react";
import { useTranslation } from "react-i18next";
import StatusPage from "./StatusPage";

interface UnderConstructionProps {
  pageName?: string;
}

// Generic "work in progress" state for any page that isn't ready yet — drop in as the page's body.
const UnderConstruction = ({ pageName }: UnderConstructionProps) => {
  const { t } = useTranslation();

  return (
    <StatusPage
      icon={<Construction size={96} strokeWidth={1.25} />}
      title={
        pageName
          ? t("errorPage.underConstructionTitleNamed", { page: pageName })
          : t("errorPage.underConstructionTitle")
      }
      description={t("errorPage.underConstructionMessage")}
      onRetry={() => window.location.reload()}
    />
  );
};

export default UnderConstruction;
