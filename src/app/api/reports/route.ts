import { NextResponse } from "next/server";
import { GenerateReportRequestSchema } from "@/lib/schemas/verdantiq";
import {
  computeDashboardSummary,
  getCompanySnapshot,
  saveAiInteraction,
  saveReportRecord,
} from "@/lib/data/store";
import { generate_report_summary } from "@/lib/gemini/client";
import type { ReportPayload } from "@/types/verdantiq";

export async function GET() {
  try {
    const snapshot = await getCompanySnapshot();
    const summary = computeDashboardSummary(snapshot);
    return NextResponse.json({
      reports: snapshot.reports,
      summary,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load reports" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.json().catch(() => ({}));
    const parsed = GenerateReportRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid report generation request", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const snapshot = await getCompanySnapshot();
    const summary = computeDashboardSummary(snapshot);
    const aiSummary = await generate_report_summary(snapshot);

    const reportingPeriod = parsed.data.reporting_period || snapshot.company.reporting_period;
    const title =
      parsed.data.title ||
      `${snapshot.company.name} — Carbon & ESG Draft Report (${reportingPeriod})`;

    const payload: ReportPayload = {
      company: snapshot.company,
      facility: snapshot.facilities[0] ?? null,
      products: snapshot.products,
      reporting_period: reportingPeriod,
      generated_at: new Date().toISOString(),
      totals: {
        total_tco2e: summary.kpis.total_tco2e,
        scope1_tco2e: summary.kpis.scope1_tco2e,
        scope2_tco2e: summary.kpis.scope2_tco2e,
        scope3_tco2e: summary.kpis.scope3_tco2e,
        total_energy_mwh: summary.kpis.energy_mwh,
        total_production_tonnes: summary.kpis.production_tonnes,
        emission_intensity_tco2e_per_tonne: summary.kpis.emission_intensity,
      },
      major_sources: summary.majorSources.map((s) => ({
        source: s.name,
        scope: s.scope,
        tco2e: s.tco2e,
        share_percent: s.share,
        is_factor_illustrative: s.isIllustrativeFactor,
      })),
      executive_summary: aiSummary.data.executive_summary,
      reporting_gaps: aiSummary.data.reporting_gaps,
      recommendations: aiSummary.data.recommendations,
      methodology_notes: [
        "All carbon figures are computed deterministically via Emissions = Activity Data × Emission Factor in Carbonnyx's TypeScript calculation engine.",
        "Scope 2 grid electricity uses CEA CO2 Baseline Database v19.0 (0.716 kg CO2e/kWh); diesel uses IPCC 2006 / MoEFCC default (2.68 kg CO2e/litre).",
        "Thermal coal (2,420 kg CO2e/tonne) and road freight (0.105 kg CO2e/tonne-km) use illustrative placeholder factors pending lab NCV & carrier verification.",
      ],
      disclaimer:
        "COMPLIANCE NOTICE: Carbonnyx is a reporting-assistance platform. This draft report does not constitute official EU CBAM, SEBI BRSR, or India CCTS certification.",
      includes_sample_data: summary.kpis.sample_records_count > 0,
      ai_mode: aiSummary.mode,
    };

    const savedReport = await saveReportRecord({
      company_id: snapshot.company.id,
      title,
      reporting_period: reportingPeriod,
      status: "draft",
      total_emissions_tco2e: summary.kpis.total_tco2e,
      scope1_tco2e: summary.kpis.scope1_tco2e,
      scope2_tco2e: summary.kpis.scope2_tco2e,
      scope3_tco2e: summary.kpis.scope3_tco2e,
      executive_summary: aiSummary.data.executive_summary,
      report_payload: payload,
      includes_sample_data: summary.kpis.sample_records_count > 0,
    });

    await saveAiInteraction({
      company_id: snapshot.company.id,
      interaction_type: "report_summary",
      prompt: `Generate executive summary for ${reportingPeriod}`,
      response_json: aiSummary.data as unknown as Record<string, unknown>,
      model_used: aiSummary.modelUsed,
      mode: aiSummary.mode,
    });

    return NextResponse.json({
      report: savedReport,
      mode: aiSummary.mode,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate report" },
      { status: 500 }
    );
  }
}
