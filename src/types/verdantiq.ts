export type EmissionScope = "Scope 1" | "Scope 2" | "Scope 3";

export type DocumentActivityType =
  | "electricity"
  | "diesel"
  | "petrol"
  | "coal"
  | "production"
  | "transportation"
  | "other";

export type ExtractionMode = "gemini" | "demo_fallback" | "manual";

export interface Company {
  id: string;
  name: string;
  industry: string;
  location: string;
  country: string;
  export_destination: string | null;
  reporting_period: string;
  cin_or_gstin: string | null;
  is_sample_data: boolean;
  created_at: string;
  updated_at: string;
}

export interface Facility {
  id: string;
  company_id: string;
  name: string;
  location: string;
  facility_type: string;
  grid_region: string;
  is_sample_data: boolean;
}

export interface Product {
  id: string;
  company_id: string;
  facility_id: string | null;
  name: string;
  cn_code: string | null;
  hs_code: string | null;
  production_route: string | null;
  annual_production_tonnes: number;
  unit: string;
  export_destination: string | null;
  is_sample_data: boolean;
}

export interface EmissionFactor {
  id: string;
  company_id: string | null;
  activity_type: string;
  fuel_or_source: string;
  scope: EmissionScope;
  unit: string;
  factor_value: number;
  factor_unit: string;
  source_name: string;
  source_year: number;
  region: string;
  is_verified: boolean;
  is_illustrative: boolean;
  methodology_notes: string | null;
}

export interface ExtractedDocumentData {
  document_type: DocumentActivityType;
  supplier_name: string;
  billing_date: string;
  reporting_period: string;
  month_label: string;
  consumption_quantity: number | null;
  consumption_unit: string;
  facility_or_meter_ref: string;
  activity_description: string;
  currency_amount_inr: number | null;
  confidence_notes: string;
  missing_or_uncertain_fields: string[];
}

export interface UploadedDocument {
  id: string;
  company_id: string;
  facility_id: string | null;
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
  storage_bucket: string;
  storage_path: string;
  document_type: DocumentActivityType;
  extraction_mode: ExtractionMode;
  extraction_status: "pending" | "extracted" | "confirmed" | "failed";
  extracted_json: ExtractedDocumentData | null;
  verified_json: ExtractedDocumentData | null;
  missing_or_uncertain_fields: string[];
  is_user_confirmed: boolean;
  confirmed_at: string | null;
  is_sample_data: boolean;
  created_at: string;
}

export interface ActivityRecord {
  id: string;
  company_id: string;
  facility_id: string | null;
  document_id: string | null;
  activity_type: DocumentActivityType;
  scope: EmissionScope;
  supplier_name: string | null;
  billing_date: string | null;
  reporting_period: string;
  month_label: string | null;
  quantity: number;
  unit: string;
  notes: string | null;
  is_user_confirmed: boolean;
  is_sample_data: boolean;
  created_at: string;
}

export interface EmissionResult {
  id: string;
  company_id: string;
  activity_record_id: string;
  emission_factor_id: string | null;
  activity_type: DocumentActivityType;
  fuel_or_source: string;
  scope: EmissionScope;
  activity_quantity: number;
  activity_unit: string;
  emission_factor_value: number;
  emission_factor_unit: string;
  emission_factor_source: string;
  is_factor_verified: boolean;
  is_factor_illustrative: boolean;
  emissions_kg_co2e: number;
  emissions_tco2e: number;
  reporting_period: string;
  month_label: string;
  methodology_description: string;
  calculation_status: "computed" | "missing_quantity" | "unknown_factor";
  is_sample_data: boolean;
  created_at: string;
}

export interface RegulationReference {
  id: string;
  framework: "EU CBAM" | "SEBI BRSR" | "India CCTS";
  code: string;
  title: string;
  summary: string;
  applicability_criteria: string;
  required_data_points: string[];
  source_citation: string;
  effective_period: string;
}

export interface ComplianceMapping {
  id: string;
  company_id: string;
  regulation_id: string;
  framework: "EU CBAM" | "SEBI BRSR" | "India CCTS";
  applicability_status: "applicable" | "partially_applicable" | "review_needed" | "not_applicable";
  readiness_status: "data_available" | "partial_data" | "missing_data";
  missing_fields: string[];
  notes: string;
  is_sample_data: boolean;
}

export interface ReportPayload {
  company: Company;
  facility: Facility | null;
  products: Product[];
  reporting_period: string;
  generated_at: string;
  totals: {
    total_tco2e: number;
    scope1_tco2e: number;
    scope2_tco2e: number;
    scope3_tco2e: number;
    total_energy_mwh: number;
    total_production_tonnes: number;
    emission_intensity_tco2e_per_tonne: number;
  };
  major_sources: Array<{
    source: string;
    scope: EmissionScope;
    tco2e: number;
    share_percent: number;
    is_factor_illustrative: boolean;
  }>;
  executive_summary: string;
  reporting_gaps: string[];
  recommendations: string[];
  methodology_notes: string[];
  disclaimer: string;
  includes_sample_data: boolean;
  ai_mode: "gemini" | "demo_fallback";
}

export interface ReportRecord {
  id: string;
  company_id: string;
  title: string;
  reporting_period: string;
  status: "draft" | "reviewed";
  total_emissions_tco2e: number;
  scope1_tco2e: number;
  scope2_tco2e: number;
  scope3_tco2e: number;
  executive_summary: string;
  report_payload: ReportPayload;
  includes_sample_data: boolean;
  created_at: string;
}

export interface AIInteraction {
  id: string;
  company_id: string;
  interaction_type:
    | "document_extraction"
    | "emission_analysis"
    | "gap_detection"
    | "regulatory_qa"
    | "recommendations"
    | "report_summary";
  prompt: string;
  response_json: Record<string, unknown>;
  model_used: string;
  mode: "gemini" | "demo_fallback";
  created_at: string;
}

export interface DashboardSummary {
  company: Company;
  storageBackend: "supabase" | "local_sandbox";
  geminiConfigured: boolean;
  kpis: {
    total_tco2e: number;
    scope1_tco2e: number;
    scope2_tco2e: number;
    scope3_tco2e: number;
    energy_mwh: number;
    production_tonnes: number;
    emission_intensity: number;
    confirmed_documents_count: number;
    sample_records_count: number;
    verified_records_count: number;
  };
  monthlyTrend: Array<{
    month: string;
    scope1: number;
    scope2: number;
    scope3: number;
    total: number;
  }>;
  majorSources: Array<{
    name: string;
    scope: EmissionScope;
    tco2e: number;
    share: number;
    isIllustrativeFactor: boolean;
    isSampleData: boolean;
  }>;
  insights: {
    headline: string;
    bullets: string[];
    mode: "gemini" | "demo_fallback";
  };
  complianceMappings: ComplianceMapping[];
}
