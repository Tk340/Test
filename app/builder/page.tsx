import { Suspense } from "react";
import { BuilderShell } from "@/components/decision/builder-shell";
import { BuilderSkeleton } from "@/components/decision/builder-skeleton";

export const metadata = {
  title: "New Decision · ClearChoice",
};

export default function BuilderPage() {
  return (
    <Suspense fallback={<BuilderSkeleton />}>
      <BuilderShell />
    </Suspense>
  );
}
