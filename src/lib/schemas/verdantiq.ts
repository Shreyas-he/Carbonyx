import { z } from "zod";

export const DocumentActivityTypeSchema = z.enum([
  "electricity",
  "diesel",
  "petrol",
  "coal",
  "production",
  "transportation",
  "other",
]);

export const EmissionScopeSchema = z.enum(["Scope 1", "Scope 2", "Scope 3"]);

export const ExtractedDocumentSchema = z.object({
  document_type: DocumentActivityTypeSchema,
  supplier_name: z.string().min(1).max(200),
  billing_date: z.string().max(64),
  reporting_period: z.string().min(1).max(100),
  month_label: z.string().min(1).max(40),
  consumption_quantity: z.number().nonnegative().nullable(),
  consumption_unit: z.string().min(1).max(40),
  facility_or_meter_ref: z.string().max(200).default("Not specified"),
  activity_description: z.string().min(1).max(500),
  currency_amount_inr: z.number().nonnegative().nullable().optional().default(null),
  confidence_notes: z.string().max(500),
  missing_or_uncertain_fields: z.array(z.string()),
});

export const ConfirmDocumentSchema = z.object({
  document_id: z.string().optional(),
  file_name: z.string().min(1),
  mime_type: z.string().min(1),
  file_size_bytes: z.number().nonnegative().default(0),
  extraction_mode: z.enum(["gemini", "demo_fallback", "manual"]),
  extracted_data: ExtractedDocumentSchema,
  verified_data: ExtractedDocumentSchema,
  emission_factor_id: z.string().optional(),
});

export const CalculationRequestSchema = z.object({
  activity_type: DocumentActivityTypeSchema,
  quantity: z.number().nonnegative(),
  unit: z.string().min(1),
  reporting_period: z.string().min(1),
  month_label: z.string().min(1),
  emission_factor_id: z.string().optional(),
});

export const StructuredAnalysisResponseSchema = z.object({
  main_findings: z.array(z.string()).min(1),
  emission_breakdown: z.array(
    z.object({
      category: z.string(),
      scope: z.string(),
      tco2e: z.number(),
      share_percent: z.number(),
      note: z.string(),
    })
  ),
  identified_gaps: z.array(
    z.object({
      gap_title: z.string(),
      framework: z.string(),
      severity: z.enum(["high", "medium", "low"]),
      explanation: z.string(),
    })
  ),
  recommended_actions: z.array(
    z.object({
      action: z.string(),
      impact: z.string(),
      timeframe: z.string(),
    })
  ),
  narrative_summary: z.string(),
  data_grounding_note: z.string(),
});

export const RegulatoryQuestionResponseSchema = z.object({
  framework: z.enum(["EU CBAM", "SEBI BRSR", "India CCTS", "General"]),
  answer: z.string(),
  applicable_requirements: z.array(z.string()),
  missing_company_data: z.array(z.string()),
  caveats: z.string(),
});

export const SustainabilityRecommendationsResponseSchema = z.object({
  prioritized_actions: z.array(
    z.object({
      title: z.string(),
      target_scope: z.string(),
      rationale: z.string(),
      estimated_feasibility: z.enum(["high", "medium", "low"]),
    })
  ),
  summary: z.string(),
});

export const ReportSummaryResponseSchema = z.object({
  executive_summary: z.string().min(20),
  reporting_gaps: z.array(z.string()).min(1),
  recommendations: z.array(z.string()).min(1),
});

export const AssistantQuerySchema = z.object({
  question: z.string().min(2).max(2000),
  intent: z
    .enum(["auto", "analysis", "gaps", "regulatory", "recommendations"])
    .optional()
    .default("auto"),
});

export const GenerateReportRequestSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  reporting_period: z.string().min(2).max(80).optional(),
});
