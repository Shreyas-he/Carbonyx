import { PrototypePage } from "@/components/layout/PrototypePage";

export default function CbamPage() {
  return (
    <PrototypePage
      title="EU CBAM Reporting Preparation"
      framework="EU CBAM (Reg 2023/956)"
      description="Prototype module for organizing Annex I iron & steel CN-code embedded emissions for shipments to Germany."
      disclaimer="Basic Scope 1 and Scope 2 logs alone do NOT satisfy official EU CBAM embedded emission methodology. Precursor scrap/ferroalloy emissions and accredited third-party verification are still required."
      highlights={[
        "Covered CN Codes tracked: 7228 30 20 (Hot-Rolled Alloy Steel Bars) & 7213 91 10 (Wire Rods)",
        "Production Route: Electric Arc Furnace (EAF) + Ladle Refining",
        "Flagged Missing Data: Precursor ferroalloy/DRI embedded emissions, lab coal NCV, and accredited verifier sign-off",
      ]}
    />
  );
}
