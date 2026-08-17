import Skeleton from './Skeleton'

const AccordionListSkeleton = ({ count = 6 }: { count?: number }) => (
  <div className="flex flex-col gap-3 mb-10">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="animate-fade-in-up" style={{ animationDelay: `${i * 60}ms` }}>
        <Skeleton className="h-[60px]" />
      </div>
    ))}
  </div>
)

export default AccordionListSkeleton
