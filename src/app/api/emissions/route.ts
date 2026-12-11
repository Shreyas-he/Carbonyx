import { NextResponse } from "next/server";
import { CalculationRequestSchema } from "@/lib/schemas/verdantiq";
import { calculateEmissionsDeterministic } from "@/lib/carbon/calculator";
import { getCompanySnapshot } from "@/lib/data/store";

export async function GET() {
  try {
    const snapshot = await getCompanySnapshot();
    return NextResponse.json({
      company: snapshot.company,
      emissionFactors: snapshot.emission_factors,
      emissionResults: snapshot.emission_results,
      activityRecords: snapshot.activity_records,
      products: snapshot.products,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load emissions" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CalculationRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid calculation input", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const snapshot = await getCompanySnapshot();
    const output = calculateEmissionsDeterministic({
      companyId: snapshot.company.id,
      activityRecordId: "preview-calculation",
      activityType: parsed.data.activity_type,
      quantity: parsed.data.quantity,
      unit: parsed.data.unit,
      reportingPeriod: parsed.data.reporting_period,
      monthLabel: parsed.data.month_label,
      factors: snapshot.emission_factors,
      preferredFactorId: parsed.data.emission_factor_id,
      isSampleData: false,
    });

    return NextResponse.json(output);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Calculation failed" },
      { status: 500 }
    );
  }
}
