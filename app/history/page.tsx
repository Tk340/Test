import { HistoryView } from "@/components/decision/history-view";

export const metadata = {
  title: "History · ClearChoice",
};

export default function HistoryPage() {
  return (
    <div className="container max-w-5xl py-8 md:py-12">
      <HistoryView />
    </div>
  );
}
