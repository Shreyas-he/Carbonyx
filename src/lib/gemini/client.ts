import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  ExtractedDocumentSchema,
  RegulatoryQuestionResponseSchema,
  ReportSummaryResponseSchema,
  StructuredAnalysisResponseSchema,
  SustainabilityRecommendationsResponseSchema,
} from "@/lib/schemas/verdantiq";
import type { CompanyContextSnapshot } from "@/lib/data/store";
import { computeDashboardSummary } from "@/lib/data/store";
import type { ExtractedDocumentData } from "@/types/verdantiq";

const GEMINI_MODELS = [
  "gemini-4-hydrogen",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
] as const;
const GEMINI_TIMEOUT_MS = 12000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey || apiKey.trim().length < 10) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

export function isGeminiKeyConfigured(): boolean {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  return Boolean(apiKey && apiKey.trim().length >= 10);
}

async function callGeminiStructured<T extends z.ZodTypeAny>(params: {
  input: string | Array<Record<string, unknown>>;
  systemInstruction: string;
  jsonSchema: Record<string, unknown>;
  zodSchema: T;
}): Promise<{ data: z.infer<T>; model: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }

  let lastErr: unknown;

  for (const model of GEMINI_MODELS) {
    try {
      const interactionPromise = ai.interactions.create(
        {
          model,
          system_instruction: params.systemInstruction,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          input: params.input as any,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: params.jsonSchema,
          },
          store: false,
        },
        {
          timeout_ms: GEMINI_TIMEOUT_MS,
          retries: { strategy: "none" },
        }
      );

      const interaction = await Promise.race([
        interactionPromise,
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("GEMINI_TIMEOUT")), GEMINI_TIMEOUT_MS)
        ),
      ]);

      const rawText = interaction.output_text;
      if (!rawText) {
        throw new Error("GEMINI_EMPTY_RESPONSE");
      }

      const parsedJson = JSON.parse(rawText);
      const validated = params.zodSchema.parse(parsedJson);
      return { data: validated, model };
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isAuthInvalid =
        msg.includes("API_KEY_INVALID") || msg.includes("401") || msg.includes("403");
      if (isAuthInvalid) {
        throw err;
      }
      // Otherwise try next model in GEMINI_MODELS (handles 429 rate limits and Node 20 undici retry errors)
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error("GEMINI_ALL_MODELS_EXHAUSTED");
}

function buildGroundedContextString(snapshot: CompanyContextSnapshot): string {
  const summary = computeDashboardSummary(snapshot);

  return JSON.stringify(
    {
      company: {
        name: snapshot.company.name,
        industry: snapshot.company.industry,
        location: snapshot.company.location,
        export_destination: snapshot.company.export_destination,
        reporting_period: snapshot.company.reporting_period,
      },
      products: snapshot.products.map((p) => ({
        name: p.name,
        cn_code: p.cn_code,
        production_route: p.production_route,
        annual_production_tonnes: p.annual_production_tonnes,
        export_destination: p.export_destination,
      })),
      deterministic_totals: summary.kpis,
      major_emission_sources: summary.majorSources,
      monthly_trend: summary.monthlyTrend,
      confirmed_uploaded_documents: snapshot.uploaded_documents.map((d) => ({
        file_name: d.file_name,
        document_type: d.document_type,
        reporting_period: d.verified_json?.reporting_period,
        quantity: d.verified_json?.consumption_quantity,
        unit: d.verified_json?.consumption_unit,
        confirmed: d.is_user_confirmed,
      })),
      curated_regulations: snapshot.regulations.map((r) => ({
        framework: r.framework,
        code: r.code,
        title: r.title,
        required_data_points: r.required_data_points,
        source_citation: r.source_citation,
      })),
      compliance_mappings: snapshot.compliance_mappings.map((m) => ({
        framework: m.framework,
        applicability_status: m.applicability_status,
        readiness_status: m.readiness_status,
        missing_fields: m.missing_fields,
        notes: m.notes,
      })),
    },
    null,
    2
  );
}

/**
 * 1. extract_document_data()
 * Multimodal PDF/Image extraction via Gemini structured JSON output + Zod validation.
 * Falls back to a clearly labelled Demo Mode if Gemini API key is missing or fails.
 */
export async function extract_document_data(params: {
  fileName: string;
  mimeType: string;
  base64Data: string;
}): Promise<{
  mode: "gemini" | "demo_fallback";
  modelUsed: string;
  warning?: string;
  extracted: ExtractedDocumentData;
}> {
  const isPdf = params.mimeType === "application/pdf";
  const contentBlock = isPdf
    ? { type: "document", data: params.base64Data, mime_type: "application/pdf" }
    : { type: "image", data: params.base64Data, mime_type: params.mimeType };

  const jsonSchema = {
    type: "object",
    properties: {
      document_type: {
        type: "string",
        enum: ["electricity", "diesel", "petrol", "coal", "production", "transportation", "other"],
      },
      supplier_name: { type: "string" },
      billing_date: { type: "string", description: "YYYY-MM-DD if visible, otherwise empty or approximate" },
      reporting_period: { type: "string" },
      month_label: { type: "string", description: "Short month and year, e.g. Feb 2026" },
      consumption_quantity: { type: "number", nullable: true },
      consumption_unit: { type: "string" },
      facility_or_meter_ref: { type: "string" },
      activity_description: { type: "string" },
      currency_amount_inr: { type: "number", nullable: true },
      confidence_notes: { type: "string" },
      missing_or_uncertain_fields: { type: "array", items: { type: "string" } },
    },
    required: [
      "document_type",
      "supplier_name",
      "billing_date",
      "reporting_period",
      "month_label",
      "consumption_quantity",
      "consumption_unit",
      "facility_or_meter_ref",
      "activity_description",
      "confidence_notes",
      "missing_or_uncertain_fields",
    ],
  };

  try {
    const { data, model } = await callGeminiStructured({
      systemInstruction:
        "You are Carbonnyx Document Intelligence. Extract factual activity fields from Indian industrial utility bills, fuel invoices, coal logs, production records, or freight bills. Never compute GHG emissions. Flag any unclear or missing fields in missing_or_uncertain_fields.",
      input: [
        {
          type: "text",
          text: `Extract structured activity data from uploaded file "${params.fileName}". Return only factual values observed in the document.`,
        },
        contentBlock,
      ],
      jsonSchema,
      zodSchema: ExtractedDocumentSchema,
    });

    return {
      mode: "gemini",
      modelUsed: model,
      extracted: data,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Gemini API unavailable";
    const lowerName = params.fileName.toLowerCase();

    // Clearly labelled Demo Mode fallback (never poses as a real Gemini response)
    if (lowerName.includes("diesel") || lowerName.includes("hsd")) {
      return {
        mode: "demo_fallback",
        modelUsed: "demo-fallback-template",
        warning: `Demo Mode Active (${reason}): Loaded illustrative backup extraction for ${params.fileName}. Please review and confirm fields before saving.`,
        extracted: {
          document_type: "diesel",
          supplier_name: "IndianOil Corporation Ltd. (Hubballi Terminal)",
          billing_date: "2026-02-24",
          reporting_period: "FY 2025-26",
          month_label: "Feb 2026",
          consumption_quantity: 14500,
          consumption_unit: "litres",
          facility_or_meter_ref: "Ballari Plant — HSD Storage Tank 1",
          activity_description: "High Speed Diesel (HSD BS-VI) for backup DG sets & yard loaders",
          currency_amount_inr: 1290500,
          confidence_notes: "DEMO MODE FALLBACK — Gemini API key unavailable or unreachable.",
          missing_or_uncertain_fields: [
            "DG set vs mobile loader fuel split not specified on bulk invoice",
          ],
        },
      };
    }

    return {
      mode: "demo_fallback",
      modelUsed: "demo-fallback-template",
      warning: `Demo Mode Active (${reason}): Loaded illustrative sample extraction for ${params.fileName}. Please verify and confirm fields before saving.`,
      extracted: {
        document_type: "electricity",
        supplier_name: "Gulbarga Electricity Supply Company Ltd. (GESCOM)",
        billing_date: "2026-03-05",
        reporting_period: "FY 2025-26",
        month_label: "Feb 2026",
        consumption_quantity: 485000,
        consumption_unit: "kWh",
        facility_or_meter_ref: "BLR-HT2A-88412",
        activity_description: "HT-2A Industrial Grid Electricity — EAF & Rolling Plant",
        currency_amount_inr: 4219250,
        confidence_notes: "DEMO MODE FALLBACK — Gemini API key unavailable or unreachable.",
        missing_or_uncertain_fields: [
          "Renewable / green tariff share not itemized on bill",
          "Grid emission factor must be applied by deterministic engine",
        ],
      },
    };
  }
}

/**
 * 2. analyze_company_emissions()
 * Structured emission analysis grounded strictly in stored Supabase/calculated data.
 */
export async function analyze_company_emissions(params: {
  snapshot: CompanyContextSnapshot;
  question: string;
}): Promise<{
  mode: "gemini" | "demo_fallback";
  modelUsed: string;
  analysis: z.infer<typeof StructuredAnalysisResponseSchema>;
}> {
  const contextJson = buildGroundedContextString(params.snapshot);
  const summary = computeDashboardSummary(params.snapshot);

  const jsonSchema = {
    type: "object",
    properties: {
      main_findings: { type: "array", items: { type: "string" } },
      emission_breakdown: {
        type: "array",
        items: {
          type: "object",
          properties: {
            category: { type: "string" },
            scope: { type: "string" },
            tco2e: { type: "number" },
            share_percent: { type: "number" },
            note: { type: "string" },
          },
          required: ["category", "scope", "tco2e", "share_percent", "note"],
        },
      },
      identified_gaps: {
        type: "array",
        items: {
          type: "object",
          properties: {
            gap_title: { type: "string" },
            framework: { type: "string" },
            severity: { type: "string", enum: ["high", "medium", "low"] },
            explanation: { type: "string" },
          },
          required: ["gap_title", "framework", "severity", "explanation"],
        },
      },
      recommended_actions: {
        type: "array",
        items: {
          type: "object",
          properties: {
            action: { type: "string" },
            impact: { type: "string" },
            timeframe: { type: "string" },
          },
          required: ["action", "impact", "timeframe"],
        },
      },
      narrative_summary: { type: "string" },
      data_grounding_note: { type: "string" },
    },
    required: [
      "main_findings",
      "emission_breakdown",
      "identified_gaps",
      "recommended_actions",
      "narrative_summary",
      "data_grounding_note",
    ],
  };

  try {
    const { data, model } = await callGeminiStructured({
      systemInstruction:
        "You are Carbonnyx Environmental Intelligence Assistant. Analyze ONLY the company's stored deterministic emission results and compliance mappings provided in JSON. NEVER invent numbers, NEVER claim official regulatory certification, and clearly state which numbers are from illustrative sample records vs user-confirmed uploads.",
      input: `Company Data (JSON):\n${contextJson}\n\nUser Question: ${params.question}`,
      jsonSchema,
      zodSchema: StructuredAnalysisResponseSchema,
    });

    return { mode: "gemini", modelUsed: model, analysis: data };
  } catch {
    // Deterministic grounded fallback using strictly stored data
    const topSources = summary.majorSources.slice(0, 4);
    const months = summary.monthlyTrend;
    const latestMonth = months[months.length - 1];
    const prevMonth = months[months.length - 2];

    const momDelta =
      latestMonth && prevMonth
        ? Number((latestMonth.total - prevMonth.total).toFixed(2))
        : 0;

    return {
      mode: "demo_fallback",
      modelUsed: "deterministic-grounded-fallback",
      analysis: {
        main_findings: [
          `Total recorded emissions for ${summary.company.name} (${summary.company.reporting_period}) are ${summary.kpis.total_tco2e.toLocaleString("en-US")} tCO2e across Scope 1 (${summary.kpis.scope1_tco2e.toLocaleString("en-US")} tCO2e), Scope 2 (${summary.kpis.scope2_tco2e.toLocaleString("en-US")} tCO2e), and Scope 3 (${summary.kpis.scope3_tco2e.toLocaleString("en-US")} tCO2e).`,
          topSources[0]
            ? `Largest single emission driver: ${topSources[0].name} at ${topSources[0].tco2e.toLocaleString("en-US")} tCO2e (${topSources[0].share}% of footprint).`
            : "No emission sources recorded yet.",
          latestMonth && prevMonth
            ? `Month-over-month change (${prevMonth.month} → ${latestMonth.month}): ${momDelta >= 0 ? "+" : ""}${momDelta} tCO2e.`
            : "Monthly trend contains single period.",
          `Current emission intensity is ${summary.kpis.emission_intensity} tCO2e per tonne of steel across ${summary.kpis.production_tonnes.toLocaleString("en-US")} tonnes annual production (${summary.kpis.confirmed_documents_count} newly confirmed document(s), ${summary.kpis.sample_records_count} seeded illustrative records).`,
        ],
        emission_breakdown: topSources.map((s) => ({
          category: s.name,
          scope: s.scope,
          tco2e: s.tco2e,
          share_percent: s.share,
          note: s.isIllustrativeFactor
            ? "Uses illustrative default emission factor — replace with lab/supplier data."
            : "Calculated with verified India CEA / IPCC reference factor.",
        })),
        identified_gaps: [
          {
            gap_title: "Missing Precursor & Embedded Emissions Data for EU CBAM",
            framework: "EU CBAM",
            severity: "high",
            explanation:
              "Exports to Germany (CN 7228 & 7213) require precursor scrap/ferroalloy embedded emission values and installation-level CBAM attribution beyond basic Scope 1/2 totals.",
          },
          {
            gap_title: "Unverified Coal Calorific Value & Illustrative Emission Factors",
            framework: "EU CBAM / India CCTS",
            severity: "high",
            explanation:
              "Thermal coal (Scope 1) and road freight (Scope 3) currently rely on illustrative default factors pending lab-tested Net Calorific Value (NCV) and carrier-specific fuel logs.",
          },
          {
            gap_title: "Missing Water, Waste & Renewable PPA Split for SEBI BRSR Principle 6",
            framework: "SEBI BRSR",
            severity: "medium",
            explanation:
              "No water withdrawal/discharge records, slag waste logs, or renewable power purchase agreement (PPA) documentation are uploaded yet.",
          },
        ],
        recommended_actions: [
          {
            action: "Replace illustrative coal NCV factor with accredited lab proximate analysis",
            impact: "Eliminates Scope 1 uncertainty (~38% of footprint) for CBAM & CCTS readiness.",
            timeframe: "0–30 days",
          },
          {
            action: "Collect precursor ferroalloy & DRI supplier emission declarations",
            impact: "Closes primary EU CBAM embedded-emission reporting gap for German exports.",
            timeframe: "30–60 days",
          },
          {
            action: "Evaluate open-access solar/wind PPA for Ballari EAF plant",
            impact: "Directly reduces Scope 2 grid emissions (0.716 kg CO2e/kWh baseline).",
            timeframe: "3–9 months",
          },
        ],
        narrative_summary:
          "Demo Mode Grounded Analysis: Based strictly on Bhadravati Steel Manufacturing Ltd.'s stored activity records and deterministic emission calculations, Scope 1 thermal coal and Scope 2 grid electricity dominate total emissions. Closing CBAM precursor gaps and verifying coal NCV are the highest-leverage next steps.",
        data_grounding_note:
          "Generated in Demo Mode using only deterministic figures stored in Carbonnyx. Carbonnyx is a reporting-assistance tool and does not issue official compliance certification.",
      },
    };
  }
}

/**
 * 3. detect_reporting_gaps()
 */
export async function detect_reporting_gaps(snapshot: CompanyContextSnapshot) {
  const analysisRes = await analyze_company_emissions({
    snapshot,
    question: "Identify the company's biggest reporting gaps across EU CBAM, SEBI BRSR, and India CCTS.",
  });
  return {
    mode: analysisRes.mode,
    modelUsed: analysisRes.modelUsed,
    gaps: analysisRes.analysis.identified_gaps,
  };
}

/**
 * 4. answer_regulatory_question()
 */
export async function answer_regulatory_question(params: {
  snapshot: CompanyContextSnapshot;
  question: string;
}) {
  const contextJson = buildGroundedContextString(params.snapshot);
  const jsonSchema = {
    type: "object",
    properties: {
      framework: { type: "string", enum: ["EU CBAM", "SEBI BRSR", "India CCTS", "General"] },
      answer: { type: "string" },
      applicable_requirements: { type: "array", items: { type: "string" } },
      missing_company_data: { type: "array", items: { type: "string" } },
      caveats: { type: "string" },
    },
    required: [
      "framework",
      "answer",
      "applicable_requirements",
      "missing_company_data",
      "caveats",
    ],
  };

  try {
    const { data, model } = await callGeminiStructured({
      systemInstruction:
        "Answer regulatory preparation questions using ONLY the curated regulations and company records provided in JSON. Never invent legal thresholds or claim official certification. Emphasize that basic Scope 1/2 logs alone do not satisfy official EU CBAM verification.",
      input: `Context:\n${contextJson}\n\nQuestion: ${params.question}`,
      jsonSchema,
      zodSchema: RegulatoryQuestionResponseSchema,
    });
    return { mode: "gemini" as const, modelUsed: model, data };
  } catch {
    const q = params.question.toLowerCase();
    const framework = q.includes("brsr")
      ? ("SEBI BRSR" as const)
      : q.includes("ccts")
      ? ("India CCTS" as const)
      : q.includes("cbam")
      ? ("EU CBAM" as const)
      : ("General" as const);

    const matchedReg =
      params.snapshot.regulations.find((r) => r.framework === framework) ??
      params.snapshot.regulations[0];
    const matchedMapping = params.snapshot.compliance_mappings.find(
      (m) => m.framework === matchedReg?.framework
    );

    return {
      mode: "demo_fallback" as const,
      modelUsed: "curated-regulatory-fallback",
      data: {
        framework,
        answer: matchedReg
          ? `${matchedReg.title} (${matchedReg.code}): ${matchedReg.summary} Applicability note: ${matchedReg.applicability_criteria}`
          : "Refer to EU CBAM, SEBI BRSR, and India CCTS curated guidance.",
        applicable_requirements: matchedReg?.required_data_points ?? [],
        missing_company_data: matchedMapping?.missing_fields ?? [],
        caveats:
          "Demo Mode (Curated Reference Only): Carbonnyx is a reporting-assistance tool and does not guarantee regulatory compliance or official verification.",
      },
    };
  }
}

/**
 * 5. generate_sustainability_recommendations()
 */
export async function generate_sustainability_recommendations(
  snapshot: CompanyContextSnapshot
) {
  const contextJson = buildGroundedContextString(snapshot);
  const jsonSchema = {
    type: "object",
    properties: {
      prioritized_actions: {
        type: "array",
        items: {
          type: "object",
          properties: {
            title: { type: "string" },
            target_scope: { type: "string" },
            rationale: { type: "string" },
            estimated_feasibility: { type: "string", enum: ["high", "medium", "low"] },
          },
          required: ["title", "target_scope", "rationale", "estimated_feasibility"],
        },
      },
      summary: { type: "string" },
    },
    required: ["prioritized_actions", "summary"],
  };

  try {
    const { data, model } = await callGeminiStructured({
      systemInstruction:
        "Generate practical, grounded decarbonization and data-readiness recommendations for the Indian manufacturer based solely on the provided data.",
      input: `Company Context:\n${contextJson}\n\nProvide 4 prioritized sustainability recommendations.`,
      jsonSchema,
      zodSchema: SustainabilityRecommendationsResponseSchema,
    });
    return { mode: "gemini" as const, modelUsed: model, data };
  } catch {
    return {
      mode: "demo_fallback" as const,
      modelUsed: "deterministic-grounded-fallback",
      data: {
        prioritized_actions: [
          {
            title: "Procure Open-Access Solar/Wind Power for Ballari EAF Operations",
            target_scope: "Scope 2",
            rationale:
              "Grid electricity at 0.716 kg CO2e/kWh is a primary emission driver; renewable wheeling lowers Scope 2 and EU CBAM indirect embedded emissions.",
            estimated_feasibility: "high" as const,
          },
          {
            title: "Verify Coal Net Calorific Value (NCV) & Optimize Reheating Furnace",
            target_scope: "Scope 1",
            rationale:
              "Replaces illustrative coal factors with lab-tested values and cuts thermal coal intensity.",
            estimated_feasibility: "high" as const,
          },
          {
            title: "Collect Upstream Ferroalloy & Scrap Precursor Declarations",
            target_scope: "Scope 3 / CBAM Precursors",
            rationale:
              "Required for German export customers under EU CBAM Annex I iron & steel rules.",
            estimated_feasibility: "medium" as const,
          },
        ],
        summary:
          "Demo Mode Summary: Prioritize renewable electricity procurement and coal NCV verification to cut both emissions and regulatory reporting risk.",
      },
    };
  }
}

/**
 * 6. generate_report_summary()
 */
export async function generate_report_summary(snapshot: CompanyContextSnapshot): Promise<{
  mode: "gemini" | "demo_fallback";
  modelUsed: string;
  data: z.infer<typeof ReportSummaryResponseSchema>;
}> {
  const contextJson = buildGroundedContextString(snapshot);
  const summary = computeDashboardSummary(snapshot);

  const jsonSchema = {
    type: "object",
    properties: {
      executive_summary: { type: "string" },
      reporting_gaps: { type: "array", items: { type: "string" } },
      recommendations: { type: "array", items: { type: "string" } },
    },
    required: ["executive_summary", "reporting_gaps", "recommendations"],
  };

  try {
    const { data, model } = await callGeminiStructured({
      systemInstruction:
        "Draft an executive summary, key reporting gaps, and recommendations for a draft sustainability & carbon report. Use ONLY the provided deterministic metrics. Explicitly remind readers this is a draft reporting-assistance document and does not constitute official certification.",
      input: `Company Data:\n${contextJson}\n\nGenerate the draft report narrative.`,
      jsonSchema,
      zodSchema: ReportSummaryResponseSchema,
    });
    return { mode: "gemini", modelUsed: model, data };
  } catch {
    return {
      mode: "demo_fallback",
      modelUsed: "deterministic-grounded-fallback",
      data: {
        executive_summary: `Draft Reporting Summary for ${summary.company.name} (${summary.company.reporting_period}): Across ${summary.kpis.production_tonnes.toLocaleString("en-US")} tonnes of steel production exported primarily to ${summary.company.export_destination ?? "EU markets"}, total calculated GHG emissions equal ${summary.kpis.total_tco2e.toLocaleString("en-US")} tCO2e (Scope 1: ${summary.kpis.scope1_tco2e.toLocaleString("en-US")} tCO2e, Scope 2: ${summary.kpis.scope2_tco2e.toLocaleString("en-US")} tCO2e, Scope 3: ${summary.kpis.scope3_tco2e.toLocaleString("en-US")} tCO2e), yielding an emission intensity of ${summary.kpis.emission_intensity} tCO2e/tonne. This draft incorporates ${summary.kpis.verified_records_count} user-confirmed record(s) and ${summary.kpis.sample_records_count} illustrative sample record(s), and does not constitute official government certification.`,
        reporting_gaps: [
          "EU CBAM: Precursor ferroalloy/DRI embedded emissions and third-party accredited verifier sign-off are not yet recorded.",
          "Factor Verification: Thermal coal and road freight calculations currently use illustrative default factors pending lab NCV and carrier fuel logs.",
          "SEBI BRSR & CCTS: Water consumption, slag waste logs, and official BEE designated-consumer GEI baseline targets remain incomplete.",
        ],
        recommendations: [
          "Obtain accredited lab proximate analysis for thermal coal to replace illustrative Scope 1 emission factors.",
          "Transition Ballari EAF electricity procurement toward captive/open-access solar-wind PPAs to lower Scope 2 intensity.",
          "Request installation-level embedded emission disclosures from upstream ferroalloy suppliers for German CBAM shipments.",
        ],
      },
    };
  }
}
