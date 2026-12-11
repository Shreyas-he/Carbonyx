import { PrototypePage } from "@/components/layout/PrototypePage";

export default function AnalyticsPage() {
  return (
    <PrototypePage
      title="Emission Analytics (Deep Dive)"
      framework="Scope 1 · 2 · 3"
      description="Prototype foundation for facility-level intensity benchmarking, fuel-mix sensitivity curves, and year-over-year emission variance."
      highlights={[
        "Compare Electric Arc Furnace electricity intensity (kWh/tonne) across monthly production batches",
        "Simulate Scope 2 reductions from open-access solar/wind PPA procurement",
        "Inspect live monthly Scope 1/2/3 breakdowns on the primary Dashboard",
      ]}
    />
  );
}
