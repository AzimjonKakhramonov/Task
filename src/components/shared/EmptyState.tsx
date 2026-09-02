import { SearchX } from "lucide-react";

interface EmptyStateProps {
  message: string;
  className?: string;
}

// "Nothing found" state for search/list results — pairs with ApiErrorState/StatusPage
// (icon + text) instead of leaving empty results as a bare line of gray text.
const EmptyState = ({ message, className = "" }: EmptyStateProps) => {
  return (
    <div className={`flex flex-col items-center gap-3 py-8 text-center ${className}`.trim()}>
      <SearchX className="text-text-20" size={40} strokeWidth={1.5} />
      <p className="text-text-60">{message}</p>
    </div>
  );
};

export default EmptyState;
