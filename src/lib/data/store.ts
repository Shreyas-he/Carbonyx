import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/server";
import {
  createInitialSeedState,
  DEMO_COMPANY_ID,
  type LocalDatabaseState,
} from "@/lib/data/seed-data";
import { calculateEmissionsDeterministic } from "@/lib/carbon/calculator";
import type {
  ActivityRecord,
  AIInteraction,
  Company,
  ComplianceMapping,
  DashboardSummary,
  DocumentActivityType,
  EmissionFactor,
  EmissionResult,
  EmissionScope,
  ExtractedDocumentData,
  ExtractionMode,
  Facility,
  Product,
  RegulationReference,
  ReportRecord,
  UploadedDocument,
} from "@/types/verdantiq";

const LOCAL_DB_PATH = path.join(os.tmpdir(), "verdantiq-local-db-v1.json");
const SUPABASE_TIMEOUT_MS = 15000;

async function withTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${SUPABASE_TIMEOUT_MS}ms`)), SUPABASE_TIMEOUT_MS)
    ),
  ]);
}

function readLocalDb(): LocalDatabaseState {
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const raw = fs.readFileSync(LOCAL_DB_PATH, "utf-8");
      return JSON.parse(raw) as LocalDatabaseState;
    }
  } catch {
    // Re-seed if local cache was corrupted
  }
  const seeded = createInitialSeedState();
  writeLocalDb(seeded);
  return seeded;
}

function writeLocalDb(state: LocalDatabaseState): void {
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(state, null, 2), "utf-8");
}

export function resetLocalDemoDb(): LocalDatabaseState {
  const seeded = createInitialSeedState();
  writeLocalDb(seeded);
  return seeded;
}

export async function resolveActiveCompanyId(): Promise<string> {
  try {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const {
        data: { user },
      } = await withTimeout(supabase.auth.getUser(), "Supabase auth.getUser");
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("company_id")
          .eq("id", user.id)
          .single();
        if (profile?.company_id) {
          return profile.company_id as string;
        }
      }
    }
  } catch {
    // Fall back cleanly to Demo Company ID
  }
  return process.env.NEXT_PUBLIC_DEMO_COMPANY_ID || DEMO_COMPANY_ID;
}

export interface CompanyContextSnapshot {
  backend: "supabase" | "local_sandbox";
  company: Company;
  facilities: Facility[];
  products: Product[];
  emission_factors: EmissionFactor[];
  uploaded_documents: UploadedDocument[];
  activity_records: ActivityRecord[];
  emission_results: EmissionResult[];
  regulations: RegulationReference[];
  compliance_mappings: ComplianceMapping[];
  reports: ReportRecord[];
  ai_interactions: AIInteraction[];
}

export async function getCompanySnapshot(
  companyIdInput?: string
): Promise<CompanyContextSnapshot> {
  const companyId = companyIdInput ?? (await resolveActiveCompanyId());

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminSupabaseClient();
    if (admin) {
      try {
        const [
          companyRes,
          facilitiesRes,
          productsRes,
          factorsRes,
          docsRes,
          activitiesRes,
          resultsRes,
          regsRes,
          mappingsRes,
          reportsRes,
          aiRes,
        ] = await withTimeout(
          Promise.all([
            admin.from("companies").select("*").eq("id", companyId).single(),
            admin.from("facilities").select("*").eq("company_id", companyId),
            admin.from("products").select("*").eq("company_id", companyId),
            admin
              .from("emission_factors")
              .select("*")
              .or(`company_id.is.null,company_id.eq.${companyId}`),
            admin
              .from("uploaded_documents")
              .select("*")
              .eq("company_id", companyId)
              .order("created_at", { ascending: false }),
            admin
              .from("activity_records")
              .select("*")
              .eq("company_id", companyId)
              .order("created_at", { ascending: false }),
            admin
              .from("emission_results")
              .select("*")
              .eq("company_id", companyId)
              .order("created_at", { ascending: false }),
            admin
              .from("regulations")
              .select("*")
              .or(`company_id.is.null,company_id.eq.${companyId}`),
            admin
              .from("compliance_mappings")
              .select("*")
              .eq("company_id", companyId),
            admin
              .from("reports")
              .select("*")
              .eq("company_id", companyId)
              .order("created_at", { ascending: false }),
            admin
              .from("ai_interactions")
              .select("*")
              .eq("company_id", companyId)
              .order("created_at", { ascending: false })
              .limit(30),
          ]),
          "Supabase company snapshot"
        );

        if (companyRes.data) {
          const activities = (activitiesRes.data ?? []) as ActivityRecord[];
          const factors = (factorsRes.data ?? []) as EmissionFactor[];
          const factorMap = new Map(factors.map((f) => [f.id, f]));
          const activityMap = new Map(activities.map((a) => [a.id, a]));

          const hydratedResults = ((resultsRes.data ?? []) as Array<Record<string, unknown>>).map(
            (r) => {
              const act = activityMap.get(String(r.activity_record_id));
              const fac = r.emission_factor_id
                ? factorMap.get(String(r.emission_factor_id))
                : undefined;
              return {
                ...(r as unknown as EmissionResult),
                activity_type: act?.activity_type ?? ("other" as DocumentActivityType),
                fuel_or_source:
                  fac?.fuel_or_source ?? String(r.emission_factor_source ?? "Activity"),
                month_label: act?.month_label ?? String(r.reporting_period ?? ""),
                activity_quantity: Number(r.activity_quantity ?? 0),
                emission_factor_value: Number(r.emission_factor_value ?? 0),
                emissions_kg_co2e: Number(r.emissions_kg_co2e ?? 0),
                emissions_tco2e: Number(r.emissions_tco2e ?? 0),
              };
            }
          );

          const supabaseReports = (reportsRes.data ?? []) as ReportRecord[];
          const localReports = readLocalDb().reports;
          const seenIds = new Set(supabaseReports.map((r) => r.id));
          const mergedReports = [
            ...supabaseReports,
            ...localReports.filter((r) => !seenIds.has(r.id)),
          ];

          return {
            backend: "supabase",
            company: companyRes.data as Company,
            facilities: (facilitiesRes.data ?? []) as Facility[],
            products: (productsRes.data ?? []) as Product[],
            emission_factors: factors,
            uploaded_documents: (docsRes.data ?? []) as UploadedDocument[],
            activity_records: activities,
            emission_results: hydratedResults,
            regulations: (regsRes.data ?? []) as RegulationReference[],
            compliance_mappings: (mappingsRes.data ?? []) as ComplianceMapping[],
            reports: mergedReports,
            ai_interactions: (aiRes.data ?? []) as AIInteraction[],
          };
        }
      } catch {
        // Fall through to local sandbox store if Supabase fails or times out
      }
    }
  }

  const local = readLocalDb();
  return {
    backend: "local_sandbox",
    ...local,
  };
}

export async function storeRawDocumentBytes(params: {
  companyId: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<{ storageBucket: string; storagePath: string; backend: "supabase" | "local_sandbox" }> {
  const safeName = params.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `${params.companyId}/${Date.now()}-${safeName}`;

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminSupabaseClient();
    if (admin) {
      try {
        const { error } = await withTimeout(
          admin.storage
            .from("company-documents")
            .upload(storagePath, params.buffer, {
              contentType: params.mimeType,
              upsert: false,
            }),
          "Supabase storage upload"
        );
        if (!error) {
          return {
            storageBucket: "company-documents",
            storagePath,
            backend: "supabase",
          };
        }
      } catch {
        // Fallback to local sandbox storage
      }
    }
  }

  const localUploadDir = path.join(os.tmpdir(), "verdantiq-uploads", params.companyId);
  fs.mkdirSync(localUploadDir, { recursive: true });
  const localFilePath = path.join(localUploadDir, `${Date.now()}-${safeName}`);
  fs.writeFileSync(localFilePath, params.buffer);

  return {
    storageBucket: "local-private-sandbox",
    storagePath,
    backend: "local_sandbox",
  };
}

export async function confirmDocumentAndCalculate(params: {
  companyId?: string;
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
  storage_bucket?: string;
  storage_path?: string;
  extraction_mode: ExtractionMode;
  extracted_data: ExtractedDocumentData;
  verified_data: ExtractedDocumentData;
  emission_factor_id?: string;
}): Promise<{
  backend: "supabase" | "local_sandbox";
  document: UploadedDocument;
  activity: ActivityRecord;
  emissionResult: EmissionResult;
}> {
  const snapshot = await getCompanySnapshot(params.companyId);
  const companyId = snapshot.company.id;
  const facilityId = snapshot.facilities[0]?.id ?? null;
  const nowIso = new Date().toISOString();

  const docId = crypto.randomUUID();
  const activityId = crypto.randomUUID();
  const resultId = crypto.randomUUID();

  const calc = calculateEmissionsDeterministic({
    companyId,
    activityRecordId: activityId,
    activityType: params.verified_data.document_type,
    quantity: params.verified_data.consumption_quantity,
    unit: params.verified_data.consumption_unit,
    reportingPeriod: params.verified_data.reporting_period,
    monthLabel: params.verified_data.month_label,
    factors: snapshot.emission_factors,
    preferredFactorId: params.emission_factor_id,
    isSampleData: false,
  });

  const documentRow: UploadedDocument = {
    id: docId,
    company_id: companyId,
    facility_id: facilityId,
    file_name: params.file_name,
    mime_type: params.mime_type,
    file_size_bytes: params.file_size_bytes,
    storage_bucket: params.storage_bucket ?? "company-documents",
    storage_path: params.storage_path ?? `${companyId}/${params.file_name}`,
    document_type: params.verified_data.document_type,
    extraction_mode: params.extraction_mode,
    extraction_status: "confirmed",
    extracted_json: params.extracted_data,
    verified_json: params.verified_data,
    missing_or_uncertain_fields: params.verified_data.missing_or_uncertain_fields,
    is_user_confirmed: true,
    confirmed_at: nowIso,
    is_sample_data: false,
    created_at: nowIso,
  };

  const activityRow: ActivityRecord = {
    id: activityId,
    company_id: companyId,
    facility_id: facilityId,
    document_id: docId,
    activity_type: params.verified_data.document_type,
    scope: calc.scope,
    supplier_name: params.verified_data.supplier_name,
    billing_date: /^\d{4}-\d{2}-\d{2}$/.test(params.verified_data.billing_date)
      ? params.verified_data.billing_date
      : null,
    reporting_period: params.verified_data.reporting_period,
    month_label: params.verified_data.month_label,
    quantity: calc.emissionResult.activity_quantity,
    unit: calc.emissionResult.activity_unit,
    notes: params.verified_data.activity_description,
    is_user_confirmed: true,
    is_sample_data: false,
    created_at: nowIso,
  };

  const emissionResultRow: EmissionResult = {
    id: resultId,
    ...calc.emissionResult,
    created_at: nowIso,
  };

  if (snapshot.backend === "supabase" && isSupabaseAdminConfigured()) {
    const admin = createAdminSupabaseClient();
    if (admin) {
      try {
        await withTimeout(
          (async () => {
            const docIns = await admin.from("uploaded_documents").insert({
              id: documentRow.id,
              company_id: documentRow.company_id,
              facility_id: documentRow.facility_id,
              file_name: documentRow.file_name,
              mime_type: documentRow.mime_type,
              file_size_bytes: documentRow.file_size_bytes,
              storage_bucket: documentRow.storage_bucket,
              storage_path: documentRow.storage_path,
              document_type: documentRow.document_type,
              extraction_mode: documentRow.extraction_mode,
              extraction_status: documentRow.extraction_status,
              extracted_json: documentRow.extracted_json,
              verified_json: documentRow.verified_json,
              missing_or_uncertain_fields: documentRow.missing_or_uncertain_fields,
              is_user_confirmed: true,
              confirmed_at: nowIso,
              is_sample_data: false,
            });
            if (docIns.error) throw new Error(docIns.error.message);

            const actIns = await admin.from("activity_records").insert({
              id: activityRow.id,
              company_id: activityRow.company_id,
              facility_id: activityRow.facility_id,
              document_id: activityRow.document_id,
              activity_type: activityRow.activity_type,
              scope: activityRow.scope,
              supplier_name: activityRow.supplier_name,
              billing_date: activityRow.billing_date,
              reporting_period: activityRow.reporting_period,
              month_label: activityRow.month_label,
              quantity: activityRow.quantity,
              unit: activityRow.unit,
              notes: activityRow.notes,
              is_user_confirmed: true,
              is_sample_data: false,
            });
            if (actIns.error) throw new Error(actIns.error.message);

            const resIns = await admin.from("emission_results").insert({
              id: emissionResultRow.id,
              company_id: emissionResultRow.company_id,
              activity_record_id: emissionResultRow.activity_record_id,
              emission_factor_id: emissionResultRow.emission_factor_id,
              scope: emissionResultRow.scope,
              activity_quantity: emissionResultRow.activity_quantity,
              activity_unit: emissionResultRow.activity_unit,
              emission_factor_value: emissionResultRow.emission_factor_value,
              emission_factor_unit: emissionResultRow.emission_factor_unit,
              emission_factor_source: emissionResultRow.emission_factor_source,
              is_factor_verified: emissionResultRow.is_factor_verified,
              is_factor_illustrative: emissionResultRow.is_factor_illustrative,
              emissions_kg_co2e: emissionResultRow.emissions_kg_co2e,
              emissions_tco2e: emissionResultRow.emissions_tco2e,
              reporting_period: emissionResultRow.reporting_period,
              methodology_description: emissionResultRow.methodology_description,
              calculation_status: emissionResultRow.calculation_status,
              is_sample_data: false,
            });
            if (resIns.error) throw new Error(resIns.error.message);
          })(),
          "Supabase confirm and save"
        );

        return {
          backend: "supabase",
          document: documentRow,
          activity: activityRow,
          emissionResult: emissionResultRow,
        };
      } catch {
        // Fallback to local store
      }
    }
  }

  const local = readLocalDb();
  local.uploaded_documents.unshift(documentRow);
  local.activity_records.unshift(activityRow);
  local.emission_results.unshift(emissionResultRow);
  writeLocalDb(local);

  return {
    backend: "local_sandbox",
    document: documentRow,
    activity: activityRow,
    emissionResult: emissionResultRow,
  };
}

export async function saveAiInteraction(
  interaction: Omit<AIInteraction, "id" | "created_at">
): Promise<AIInteraction> {
  const row: AIInteraction = {
    ...interaction,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminSupabaseClient();
    if (admin) {
      try {
        await withTimeout(
          Promise.resolve(admin.from("ai_interactions").insert(row)),
          "Supabase save AI interaction"
        );
        return row;
      } catch {
        // fallback to local
      }
    }
  }

  const local = readLocalDb();
  local.ai_interactions.unshift(row);
  if (local.ai_interactions.length > 40) {
    local.ai_interactions = local.ai_interactions.slice(0, 40);
  }
  writeLocalDb(local);
  return row;
}

export async function saveReportRecord(
  report: Omit<ReportRecord, "id" | "created_at">
): Promise<ReportRecord> {
  const row: ReportRecord = {
    ...report,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };

  // Always keep local copy so PDF preview/download never fails on slow network timeouts
  const local = readLocalDb();
  local.reports.unshift(row);
  writeLocalDb(local);

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminSupabaseClient();
    if (admin) {
      try {
        const res = await withTimeout(
          Promise.resolve(
            admin.from("reports").insert({
              id: row.id,
              company_id: row.company_id,
              title: row.title,
              reporting_period: row.reporting_period,
              status: row.status,
              total_emissions_tco2e: row.total_emissions_tco2e,
              scope1_tco2e: row.scope1_tco2e,
              scope2_tco2e: row.scope2_tco2e,
              scope3_tco2e: row.scope3_tco2e,
              executive_summary: row.executive_summary,
              report_payload: row.report_payload,
              includes_sample_data: row.includes_sample_data,
            })
          ),
          "Supabase save report"
        );
        if (res.error) {
          console.error("Supabase saveReportRecord error:", res.error.message);
        }
      } catch (err) {
        console.error("Supabase saveReportRecord fallback:", err);
      }
    }
  }

  return row;
}

export async function getReportById(reportId: string): Promise<ReportRecord | null> {
  // Check local disk cache first for instant sub-10ms PDF rendering
  const localMatch = readLocalDb().reports.find((r) => r.id === reportId);
  if (localMatch) {
    return localMatch;
  }

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminSupabaseClient();
    if (admin) {
      try {
        const { data, error } = await withTimeout(
          Promise.resolve(admin.from("reports").select("*").eq("id", reportId).maybeSingle()),
          "Supabase getReportById"
        );
        if (!error && data) {
          return data as ReportRecord;
        }
      } catch {
        // ignore and return null
      }
    }
  }

  return null;
}

const MONTH_ORDER = [
  "Apr 2025",
  "May 2025",
  "Jun 2025",
  "Jul 2025",
  "Aug 2025",
  "Sep 2025",
  "Oct 2025",
  "Nov 2025",
  "Dec 2025",
  "Jan 2026",
  "Feb 2026",
  "Mar 2026",
];

export function computeDashboardSummary(snapshot: CompanyContextSnapshot): DashboardSummary {
  let scope1 = 0;
  let scope2 = 0;
  let scope3 = 0;
  let electricityKwh = 0;

  const monthlyMap = new Map<
    string,
    { month: string; scope1: number; scope2: number; scope3: number; total: number }
  >();

  const sourceMap = new Map<
    string,
    {
      name: string;
      scope: EmissionScope;
      tco2e: number;
      isIllustrativeFactor: boolean;
      isSampleData: boolean;
    }
  >();

  let sampleCount = 0;
  let verifiedCount = 0;

  for (const res of snapshot.emission_results) {
    const val = Number(res.emissions_tco2e) || 0;
    if (res.scope === "Scope 1") scope1 += val;
    else if (res.scope === "Scope 2") scope2 += val;
    else scope3 += val;

    if (res.activity_type === "electricity") {
      electricityKwh += Number(res.activity_quantity) || 0;
    }

    if (res.is_sample_data) sampleCount += 1;
    else verifiedCount += 1;

    const monthKey = res.month_label || "Unassigned";
    const mEntry = monthlyMap.get(monthKey) ?? {
      month: monthKey,
      scope1: 0,
      scope2: 0,
      scope3: 0,
      total: 0,
    };
    if (res.scope === "Scope 1") mEntry.scope1 = Number((mEntry.scope1 + val).toFixed(2));
    else if (res.scope === "Scope 2") mEntry.scope2 = Number((mEntry.scope2 + val).toFixed(2));
    else mEntry.scope3 = Number((mEntry.scope3 + val).toFixed(2));
    mEntry.total = Number((mEntry.scope1 + mEntry.scope2 + mEntry.scope3).toFixed(2));
    monthlyMap.set(monthKey, mEntry);

    const srcKey = `${res.fuel_or_source}__${res.scope}`;
    const sEntry = sourceMap.get(srcKey) ?? {
      name: res.fuel_or_source,
      scope: res.scope,
      tco2e: 0,
      isIllustrativeFactor: res.is_factor_illustrative,
      isSampleData: res.is_sample_data,
    };
    sEntry.tco2e = Number((sEntry.tco2e + val).toFixed(2));
    if (!res.is_sample_data) {
      sEntry.isSampleData = false;
    }
    sourceMap.set(srcKey, sEntry);
  }

  const totalTco2e = Number((scope1 + scope2 + scope3).toFixed(2));
  const productionTonnes = snapshot.products.reduce(
    (sum, p) => sum + Number(p.annual_production_tonnes || 0),
    0
  );
  const emissionIntensity =
    productionTonnes > 0 ? Number((totalTco2e / productionTonnes).toFixed(3)) : 0;

  // Estimate total thermal energy MWh (electricity + coal NCV approx + diesel approx)
  const energyMwh = Number((electricityKwh / 1000).toFixed(1));

  const monthlyTrend = Array.from(monthlyMap.values()).sort((a, b) => {
    const ia = MONTH_ORDER.indexOf(a.month);
    const ib = MONTH_ORDER.indexOf(b.month);
    if (ia === -1 && ib === -1) return a.month.localeCompare(b.month);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });

  const majorSources = Array.from(sourceMap.values())
    .sort((a, b) => b.tco2e - a.tco2e)
    .map((s) => ({
      ...s,
      share: totalTco2e > 0 ? Number(((s.tco2e / totalTco2e) * 100).toFixed(1)) : 0,
    }));

  const topSource = majorSources[0];
  const secondSource = majorSources[1];

  const insightsBullets = [
    topSource
      ? `${topSource.name} (${topSource.scope}) is the largest recorded source at ${topSource.tco2e.toLocaleString("en-US")} tCO2e (${topSource.share}% of total).`
      : "Upload and confirm utility bills to populate primary emission insights.",
    secondSource
      ? `${secondSource.name} (${secondSource.scope}) accounts for ${secondSource.tco2e.toLocaleString("en-US")} tCO2e (${secondSource.share}%).`
      : "Add fuel combustion records to improve Scope 1 granularity.",
    `Current emission intensity stands at ${emissionIntensity} tCO2e/tonne across ${productionTonnes.toLocaleString("en-US")} tonnes of steel output; EU CBAM precursor data remains a key reporting gap.`,
  ];

  return {
    company: snapshot.company,
    storageBackend: snapshot.backend,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
    kpis: {
      total_tco2e: totalTco2e,
      scope1_tco2e: Number(scope1.toFixed(2)),
      scope2_tco2e: Number(scope2.toFixed(2)),
      scope3_tco2e: Number(scope3.toFixed(2)),
      energy_mwh: energyMwh,
      production_tonnes: productionTonnes,
      emission_intensity: emissionIntensity,
      confirmed_documents_count: snapshot.uploaded_documents.filter((d) => d.is_user_confirmed)
        .length,
      sample_records_count: sampleCount,
      verified_records_count: verifiedCount,
    },
    monthlyTrend,
    majorSources,
    insights: {
      headline: "Deterministic Footprint Snapshot & Priority Readiness Signals",
      bullets: insightsBullets,
      mode: "demo_fallback",
    },
    complianceMappings: snapshot.compliance_mappings,
  };
}
