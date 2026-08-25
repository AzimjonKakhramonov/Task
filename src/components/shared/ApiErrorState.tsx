import { Construction } from "lucide-react";
import { useTranslation } from "react-i18next";
import StatusPage from "./StatusPage";

interface ApiErrorStateProps {
  error: unknown;
  onRetry?: () => void;
}

const getStatus = (error: unknown): number | undefined => {
  if (error && typeof error === "object" && "response" in error) {
    const response = (error as { response?: { status?: number } }).response;
    return response?.status;
  }
  return undefined;
};

const ApiErrorState = ({ error, onRetry = () => window.location.reload() }: ApiErrorStateProps) => {
  const { t } = useTranslation();
  const status = getStatus(error);

  const copy = (() => {
    switch (status) {
      case 400:
        return { title: t("errorPage.badRequestTitle"), message: t("errorPage.badRequestMessage") };
      case 401:
        return { title: t("errorPage.unauthorizedTitle"), message: t("errorPage.unauthorizedMessage") };
      case 402:
        return { title: t("errorPage.paymentRequiredTitle"), message: t("errorPage.paymentRequiredMessage") };
      case 403:
        return { title: t("errorPage.forbiddenTitle"), message: t("errorPage.forbiddenMessage") };
      case 404:
        return { title: t("errorPage.notFoundTitle"), message: t("errorPage.notFoundMessage") };
      default:
        return { title: t("errorPage.crashTitle"), message: t("errorPage.crashMessage") };
    }
  })();

  return (
    <StatusPage
      icon={<Construction size={96} strokeWidth={1.25} />}
      title={copy.title}
      description={copy.message}
      onRetry={onRetry}
    />
  );
};

export default ApiErrorState;
