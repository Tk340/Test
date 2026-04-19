import { Suspense } from "react";
import { ResultsView } from "@/components/decision/results-view";
import { BuilderSkeleton } from "@/components/decision/builder-skeleton";

export const metadata = {
  title: "Results · ClearChoice",
};

export default function ResultsPage() {
  return (
    <Suspense fallback={<BuilderSkeleton />}>
      <ResultsView />
    </Suspense>
  );
}
