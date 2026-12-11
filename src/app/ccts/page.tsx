import { PrototypePage } from "@/components/layout/PrototypePage";

export default function CctsPage() {
  return (
    <PrototypePage
      title="India CCTS Monitoring"
      framework="India CCTS / BEE"
      description="Prototype module tracking gate-to-gate GHG emission intensity (tCO2e per tonne steel) against India Carbon Credit Trading Scheme readiness."
      highlights={[
        "Current Intensity Tracked: Deterministic tCO2e / 25,000 tonnes annual steel production",
        "Pending Confirmation: Official BEE Designated Consumer threshold applicability & baseline GEI target",
        "Requires independent accredited carbon verification before Carbon Credit Certificate (CCC) issuance",
      ]}
    />
  );
}
