import { Suspense } from "react";
import { connection } from "next/server";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { computeDashboardSummary, getCompanySnapshot } from "@/lib/data/store";

async function DashboardDataLoader() {
  await connection();
  const snapshot = await getCompanySnapshot();
  const summary = computeDashboardSummary(snapshot);

  return <DashboardClient initialSummary={summary} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-transparent text-muted-foreground flex items-center justify-center text-sm">
          Loading Carbonnyx Dashboard...
        </div>
      }
    >
      <DashboardDataLoader />
    </Suspense>
  );
}
