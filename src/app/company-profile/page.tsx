import { PrototypePage } from "@/components/layout/PrototypePage";

export default function CompanyProfilePage() {
  return (
    <PrototypePage
      title="Company & Facility Profile"
      framework="Entity Setup"
      description="Prototype foundation for managing ABC Steel Manufacturing Pvt. Ltd. (Ballari, Karnataka), manufacturing sites, CN-coded steel products, and Germany export destinations."
      highlights={[
        "Legal Entity: ABC Steel Manufacturing Pvt. Ltd. — Steel Manufacturing (Karnataka, India)",
        "Primary Facility: Ballari Electric Arc & Rolling Plant (India Southern Grid)",
        "Exported Products: Hot-Rolled Alloy Steel Bars (CN 7228 30 20) & Cold-Drawn Carbon Steel Wire Rods (CN 7213 91 10) → Germany",
      ]}
    />
  );
}
