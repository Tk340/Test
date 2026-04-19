import { Skeleton } from "@/components/ui/skeleton";

export function BuilderSkeleton() {
  return (
    <div className="container max-w-4xl py-8 md:py-12">
      <Skeleton className="h-4 w-40" />
      <div className="mt-8 grid grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
      <div className="mt-10 space-y-4">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}
