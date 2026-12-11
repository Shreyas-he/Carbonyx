import { describe, expect, it } from "vitest";
import { calculateEmissionsDeterministic } from "../calculator";
import { DEMO_COMPANY_ID, SEED_EMISSION_FACTORS } from "../../data/seed-data";

describe("Deterministic Carbon Calculation Engine", () => {
  it("computes Scope 2 emissions accurately for a normal electricity bill (485,000 kWh × 0.716 kg CO2e/kWh)", () => {
    const result = calculateEmissionsDeterministic({
      companyId: DEMO_COMPANY_ID,
      activityRecordId: "act-elec-1",
      activityType: "electricity",
      quantity: 485000,
      unit: "kWh",
      reportingPeriod: "FY 2025-26",
      monthLabel: "Feb 2026",
      factors: SEED_EMISSION_FACTORS,
    });

    expect(result.status).toBe("computed");
    expect(result.scope).toBe("Scope 2");
    expect(result.emissionsKgCo2e).toBe(347260);
    expect(result.emissionsTco2e).toBe(347.26);
    expect(result.factorUsed?.is_verified).toBe(true);
    expect(result.factorUsed?.is_illustrative).toBe(false);
    expect(result.methodologyDescription).toContain("0.716 kg CO2e/kWh");
  });

  it("normalizes MWh to kWh deterministically", () => {
    const result = calculateEmissionsDeterministic({
      companyId: DEMO_COMPANY_ID,
      activityRecordId: "act-elec-mwh",
      activityType: "electricity",
      quantity: 100,
      unit: "MWh",
      reportingPeriod: "FY 2025-26",
      monthLabel: "Feb 2026",
      factors: SEED_EMISSION_FACTORS,
    });

    expect(result.status).toBe("computed");
    expect(result.emissionsKgCo2e).toBe(71600);
    expect(result.emissionsTco2e).toBe(71.6);
  });

  it("handles zero or missing quantity gracefully with missing_quantity status", () => {
    const zeroResult = calculateEmissionsDeterministic({
      companyId: DEMO_COMPANY_ID,
      activityRecordId: "act-zero",
      activityType: "electricity",
      quantity: 0,
      unit: "kWh",
      reportingPeriod: "FY 2025-26",
      monthLabel: "Feb 2026",
      factors: SEED_EMISSION_FACTORS,
    });

    expect(zeroResult.status).toBe("missing_quantity");
    expect(zeroResult.emissionsKgCo2e).toBe(0);
    expect(zeroResult.emissionsTco2e).toBe(0);

    const nullResult = calculateEmissionsDeterministic({
      companyId: DEMO_COMPANY_ID,
      activityRecordId: "act-null",
      activityType: "diesel",
      quantity: null,
      unit: "litres",
      reportingPeriod: "FY 2025-26",
      monthLabel: "Feb 2026",
      factors: SEED_EMISSION_FACTORS,
    });

    expect(nullResult.status).toBe("missing_quantity");
    expect(nullResult.emissionsTco2e).toBe(0);
  });

  it("handles unknown emission factor or unmapped activity type cleanly without throwing", () => {
    const unknownActivity = calculateEmissionsDeterministic({
      companyId: DEMO_COMPANY_ID,
      activityRecordId: "act-unknown",
      activityType: "other",
      quantity: 500,
      unit: "kg",
      reportingPeriod: "FY 2025-26",
      monthLabel: "Feb 2026",
      factors: SEED_EMISSION_FACTORS,
    });

    expect(unknownActivity.status).toBe("unknown_factor");
    expect(unknownActivity.emissionsKgCo2e).toBe(0);
    expect(unknownActivity.emissionsTco2e).toBe(0);
    expect(unknownActivity.factorUsed).toBeNull();
  });
});
