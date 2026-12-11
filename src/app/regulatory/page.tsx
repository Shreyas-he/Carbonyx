import { PrototypePage } from "@/components/layout/PrototypePage";

export default function RegulatoryPage() {
  return (
    <PrototypePage
      title="Regulatory Intelligence Library"
      framework="Curated Reference Data"
      description="Prototype workspace displaying curated, clearly-sourced reference summaries for EU CBAM, SEBI BRSR, and India CCTS."
      highlights={[
        "EU Regulation 2023/956 & Implementing Regulation 2023/1773 (CBAM Iron & Steel)",
        "SEBI Circular SEBI/HO/CFD/CFD-SEC-2/P/CIR/2023/122 (BRSR Core Principle 6)",
        "Ministry of Power S.O. 2825(E) — Carbon Credit Trading Scheme, 2023 (BEE)",
      ]}
    />
  );
}
