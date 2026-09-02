import Skeleton from "../../shared/Skeleton";

// Mirrors DatasetCard's layout (date+rating row, title, org, code+badges row, sphere+download
// row) so the loading state doesn't visually jump once real cards replace it.
const DatasetCardSkeleton = () => (
  <div className="bg-white rounded-xl p-5">
    <div className="flex items-center justify-between gap-4 mb-3">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-4 w-24" />
    </div>
    <Skeleton className="h-5 w-3/4 mb-2" />
    <Skeleton className="h-4 w-2/5 mb-4" />
    <div className="flex items-center gap-2 mb-4">
      <Skeleton className="h-5 w-16" />
      <Skeleton className="h-6 w-20 rounded-full" />
    </div>
    <div className="flex items-center justify-between gap-2">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-8 w-36" />
    </div>
  </div>
);

export default DatasetCardSkeleton;
