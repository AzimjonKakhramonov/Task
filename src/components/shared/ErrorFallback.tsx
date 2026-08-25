import { Construction } from "lucide-react";
import { useTranslation } from "react-i18next";
import Container from "./Container";
import StatusPage from "./StatusPage";

const ErrorFallback = () => {
  const { t } = useTranslation();

  return (
    <div className="bg-bg-gray flex-1 min-h-screen">
      <Container>
        <StatusPage
          icon={<Construction size={96} strokeWidth={1.25} />}
          title={t("errorPage.crashTitle")}
          description={t("errorPage.crashMessage")}
          onRetry={() => window.location.reload()}
        />
      </Container>
    </div>
  );
};

export default ErrorFallback;
