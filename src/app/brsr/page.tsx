import { PrototypePage } from "@/components/layout/PrototypePage";

export default function BrsrPage() {
  return (
    <PrototypePage
      title="SEBI BRSR Principle 6 Preparation"
      framework="SEBI BRSR Core"
      description="Prototype module mapping electricity, fuel, GHG intensity, water, and waste indicators to SEBI BRSR Principle 6."
      highlights={[
        "Populated from Ledger: Total Grid Electricity (MWh), Scope 1 & Scope 2 GHG emissions (tCO2e)",
        "Flagged Missing Data: Water withdrawal & effluent discharge logs, slag/hazardous waste recovery records",
        "Supports Tier-1 supplier ESG requests from listed Indian OEM buyers",
      ]}
    />
  );
}
