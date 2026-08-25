import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

interface StatusPageProps {
  icon: ReactNode;
  title: string;
  description?: string;
  onRetry?: () => void;
  children?: ReactNode;
}

const StatusPage = ({ icon, title, description, onRetry, children }: StatusPageProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center text-center px-6 py-20 gap-3 max-w-lg mx-auto">
      <div className="text-gray-300">{icon}</div>
      <h1 className="text-2xl sm:text-3xl font-bold text-black mt-2">{title}</h1>
      {description && <p className="text-black/50 max-w-md">{description}</p>}
      {children}
      <div className="flex items-center gap-8 mt-6">
        <Link to="/" className="flex items-center gap-1 text-primary hover:underline">
          <ChevronLeft size={18} />
          {t("errorPage.goHome")}
        </Link>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="flex items-center gap-1 text-primary hover:underline"
          >
            {t("errorPage.retry")}
            <RotateCcw size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default StatusPage;
