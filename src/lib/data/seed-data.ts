import type {
  ActivityRecord,
  AIInteraction,
  Company,
  ComplianceMapping,
  EmissionFactor,
  EmissionResult,
  Facility,
  Product,
  RegulationReference,
  ReportRecord,
  UploadedDocument,
} from "@/types/verdantiq";

export const DEMO_COMPANY_ID = "11111111-1111-4111-8111-111111111111";

export const SEED_COMPANY: Company = {
  id: DEMO_COMPANY_ID,
  name: "Bhadravati Steel Manufacturing Ltd.",
  industry: "Steel Manufacturing",
  location: "Ballari, Karnataka, India",
  country: "India",
  export_destination: "Germany",
  reporting_period: "FY 2025-26",
  cin_or_gstin: "29AABCA1234F1Z5 (Illustrative)",
  is_sample_data: true,
  created_at: "2025-04-01T00:00:00.000Z",
  updated_at: "2026-02-01T00:00:00.000Z",
};

export const SEED_FACILITY: Facility = {
  id: "22222222-2222-4222-8222-222222222221",
  company_id: DEMO_COMPANY_ID,
  name: "Ballari Electric Arc & Rolling Plant",
  location: "Ballari, Karnataka, India",
  facility_type: "Secondary Steelmaking & Rolling Mill",
  grid_region: "India - Southern Grid (CEA)",
  is_sample_data: true,
};

export const SEED_PRODUCTS: Product[] = [
  {
    id: "33333333-3333-4333-8333-333333333301",
    company_id: DEMO_COMPANY_ID,
    facility_id: SEED_FACILITY.id,
    name: "Hot-Rolled Alloy Steel Bars",
    cn_code: "7228 30 20",
    hs_code: "722830",
    production_route: "Electric Arc Furnace (EAF) + Ladle Refining",
    annual_production_tonnes: 18500,
    unit: "tonnes",
    export_destination: "Germany",
    is_sample_data: true,
  },
  {
    id: "33333333-3333-4333-8333-333333333302",
    company_id: DEMO_COMPANY_ID,
    facility_id: SEED_FACILITY.id,
    name: "Cold-Drawn Carbon Steel Wire Rods",
    cn_code: "7213 91 10",
    hs_code: "721391",
    production_route: "EAF Billet Reheating & Wire Drawing",
    annual_production_tonnes: 6500,
    unit: "tonnes",
    export_destination: "Germany",
    is_sample_data: true,
  },
];

export const SEED_EMISSION_FACTORS: EmissionFactor[] = [
  {
    id: "44444444-4444-4444-8444-444444444401",
    company_id: null,
    activity_type: "electricity",
    fuel_or_source: "Grid Electricity (Karnataka / India National Grid)",
    scope: "Scope 2",
    unit: "kWh",
    factor_value: 0.716,
    factor_unit: "kg CO2e/kWh",
    source_name: "CEA CO2 Baseline Database v19.0 (Weighted Average Grid Factor)",
    source_year: 2024,
    region: "India",
    is_verified: true,
    is_illustrative: false,
    methodology_notes:
      "Location-based Scope 2 grid electricity emission factor published by the Central Electricity Authority (CEA), India.",
  },
  {
    id: "44444444-4444-4444-8444-444444444402",
    company_id: null,
    activity_type: "diesel",
    fuel_or_source: "High Speed Diesel (Stationary & Backup DG Sets)",
    scope: "Scope 1",
    unit: "litres",
    factor_value: 2.68,
    factor_unit: "kg CO2e/litre",
    source_name: "IPCC 2006 / MoEFCC India Default Diesel Factor",
    source_year: 2024,
    region: "India",
    is_verified: true,
    is_illustrative: false,
    methodology_notes:
      "Direct combustion Scope 1 factor for industrial diesel generators and mobile plant equipment.",
  },
  {
    id: "44444444-4444-4444-8444-444444444403",
    company_id: null,
    activity_type: "petrol",
    fuel_or_source: "Motor Gasoline / Petrol (Plant Fleet)",
    scope: "Scope 1",
    unit: "litres",
    factor_value: 2.31,
    factor_unit: "kg CO2e/litre",
    source_name: "IPCC 2006 / DEFRA Illustrative Reference",
    source_year: 2024,
    region: "India",
    is_verified: false,
    is_illustrative: true,
    methodology_notes:
      "Illustrative mobile combustion factor pending plant-specific fuel density verification.",
  },
  {
    id: "44444444-4444-4444-8444-444444444404",
    company_id: null,
    activity_type: "coal",
    fuel_or_source: "Bituminous / Thermal Coal (Reheating & Direct Reduction)",
    scope: "Scope 1",
    unit: "tonnes",
    factor_value: 2420,
    factor_unit: "kg CO2e/tonne",
    source_name: "IPCC 2006 Stationary Combustion (Illustrative Default NCV)",
    source_year: 2024,
    region: "India",
    is_verified: false,
    is_illustrative: true,
    methodology_notes:
      "Illustrative placeholder factor pending coal proximate/ultimate lab analysis (NCV & carbon content).",
  },
  {
    id: "44444444-4444-4444-8444-444444444405",
    company_id: null,
    activity_type: "transportation",
    fuel_or_source: "Road Freight Transport (Heavy Duty Diesel Truck)",
    scope: "Scope 3",
    unit: "tonne-km",
    factor_value: 0.105,
    factor_unit: "kg CO2e/tonne-km",
    source_name: "India GHG Program Road Freight Illustrative Factor",
    source_year: 2024,
    region: "India",
    is_verified: false,
    is_illustrative: true,
    methodology_notes:
      "Illustrative Scope 3 freight factor for Ballari plant to port dispatches.",
  },
];

export const SEED_REGULATIONS: RegulationReference[] = [
  {
    id: "55555555-5555-4555-8555-555555555501",
    framework: "EU CBAM",
    code: "EU Reg 2023/956",
    title: "EU Carbon Border Adjustment Mechanism — Iron & Steel Embedded Emissions",
    summary:
      "Requires EU importers of covered iron and steel CN codes (e.g., 7213, 7228) to report verified direct and indirect embedded emissions, production routes, and precursor inputs.",
    applicability_criteria:
      "Applicable to exporters shipping covered Annex I iron & steel CN codes into EU customs territory such as Germany.",
    required_data_points: [
      "CN code & product classification",
      "Production route (EAF / BF-BOF)",
      "Installation-level direct fuel & electricity",
      "Precursor scrap/ferroalloy embedded emissions",
      "Carbon price paid in country of origin",
    ],
    source_citation:
      "European Parliament & Council Regulation (EU) 2023/956 & Implementing Regulation (EU) 2023/1773",
    effective_period: "Transitional 2023–2025; Definitive regime 2026+",
  },
  {
    id: "55555555-5555-4555-8555-555555555502",
    framework: "SEBI BRSR",
    code: "SEBI BRSR Principle 6",
    title: "SEBI Business Responsibility and Sustainability Reporting — Environment",
    summary:
      "Principle 6 covers total energy consumption, energy intensity, Scope 1 & Scope 2 GHG emissions, water withdrawal/consumption, waste generation, and environmental initiatives.",
    applicability_criteria:
      "Mandatory for top 1,000 listed Indian entities by market capitalization; increasingly requested across Tier-1 manufacturing supply chains.",
    required_data_points: [
      "Total energy consumption (renewable & non-renewable)",
      "Scope 1 and Scope 2 GHG emissions",
      "GHG emission intensity per rupee / tonne",
      "Water withdrawal & discharge logs",
      "Hazardous & non-hazardous waste recovery",
    ],
    source_citation:
      "SEBI Circular SEBI/HO/CFD/CFD-SEC-2/P/CIR/2023/122 (BRSR Core Framework)",
    effective_period: "FY 2023–24 onwards",
  },
  {
    id: "55555555-5555-4555-8555-555555555503",
    framework: "India CCTS",
    code: "MoP CCTS 2023 / BEE",
    title: "India Carbon Credit Trading Scheme — Steel Sector Intensity Targets",
    summary:
      "Establishes GHG emission intensity targets (tCO2e per tonne of equivalent product) for energy-intensive sectors including Iron & Steel, administered by BEE.",
    applicability_criteria:
      "Applies to designated/obligated industrial consumers meeting Bureau of Energy Efficiency (BEE) energy thresholds in India.",
    required_data_points: [
      "Sector & sub-sector classification",
      "Gate-to-gate GHG emission intensity (tCO2e/tonne)",
      "Verified annual production volume",
      "Assigned GEI target vs achieved GEI",
      "Carbon Credit Certificates (CCCs) balance",
    ],
    source_citation:
      "Ministry of Power Notification S.O. 2825(E) — Carbon Credit Trading Scheme, 2023 & BEE Detailed Procedure",
    effective_period: "2025–26 Compliance Cycles",
  },
];

export const SEED_COMPLIANCE_MAPPINGS: ComplianceMapping[] = [
  {
    id: "66666666-6666-4666-8666-666666666601",
    company_id: DEMO_COMPANY_ID,
    regulation_id: SEED_REGULATIONS[0].id,
    framework: "EU CBAM",
    applicability_status: "applicable",
    readiness_status: "partial_data",
    missing_fields: [
      "Precursor ferroalloy & DRI embedded emissions",
      "Lab-verified coal Net Calorific Value (NCV)",
      "Independent accredited verifier sign-off (not provided by Carbonnyx)",
    ],
    notes:
      "Exports hot-rolled alloy steel bars (CN 7228) and wire rods (CN 7213) to Germany. Basic Scope 1/2 logs alone do not satisfy official CBAM methodology.",
    is_sample_data: true,
  },
  {
    id: "66666666-6666-4666-8666-666666666602",
    company_id: DEMO_COMPANY_ID,
    regulation_id: SEED_REGULATIONS[1].id,
    framework: "SEBI BRSR",
    applicability_status: "review_needed",
    readiness_status: "partial_data",
    missing_fields: [
      "Water withdrawal & effluent discharge logs",
      "Slag & hazardous waste disposal quantities",
      "Renewable vs grid energy tariff split",
    ],
    notes:
      "Preparing BRSR Principle 6 aligned metrics for listed OEM customers requesting Tier-1 supplier disclosures.",
    is_sample_data: true,
  },
  {
    id: "66666666-6666-4666-8666-666666666603",
    company_id: DEMO_COMPANY_ID,
    regulation_id: SEED_REGULATIONS[2].id,
    framework: "India CCTS",
    applicability_status: "review_needed",
    readiness_status: "partial_data",
    missing_fields: [
      "Official BEE Designated Consumer threshold confirmation",
      "Baseline vs target GEI trajectory assignment",
    ],
    notes:
      "Tracking gate-to-gate tCO2e/tonne steel intensity to prepare for India CCTS obligations.",
    is_sample_data: true,
  },
];

// Monthly illustrative sample activity data for FY 2025-26 (Apr 2025 - Jan 2026)
// Feb 2026 is intentionally left un-uploaded so the live demo upload of Feb 2026 Electricity Bill adds a real month!
const MONTHLY_SEED_RAW: Array<{
  month: string;
  date: string;
  electricity_kwh: number;
  coal_tonnes: number;
  diesel_litres: number;
  freight_tkm: number;
}> = [
  { month: "Apr 2025", date: "2025-04-30", electricity_kwh: 442000, coal_tonnes: 148, diesel_litres: 11800, freight_tkm: 195000 },
  { month: "May 2025", date: "2025-05-31", electricity_kwh: 458000, coal_tonnes: 152, diesel_litres: 12400, freight_tkm: 205000 },
  { month: "Jun 2025", date: "2025-06-30", electricity_kwh: 435000, coal_tonnes: 145, diesel_litres: 11200, freight_tkm: 188000 },
  { month: "Jul 2025", date: "2025-07-31", electricity_kwh: 462000, coal_tonnes: 156, diesel_litres: 13100, freight_tkm: 212000 },
  { month: "Aug 2025", date: "2025-08-31", electricity_kwh: 471000, coal_tonnes: 160, diesel_litres: 12900, freight_tkm: 218000 },
  { month: "Sep 2025", date: "2025-09-30", electricity_kwh: 454000, coal_tonnes: 151, diesel_litres: 12100, freight_tkm: 204000 },
  { month: "Oct 2025", date: "2025-10-31", electricity_kwh: 479000, coal_tonnes: 164, diesel_litres: 13400, freight_tkm: 226000 },
  { month: "Nov 2025", date: "2025-11-30", electricity_kwh: 468000, coal_tonnes: 158, diesel_litres: 12800, freight_tkm: 215000 },
  { month: "Dec 2025", date: "2025-12-31", electricity_kwh: 492000, coal_tonnes: 169, diesel_litres: 14100, freight_tkm: 234000 },
  { month: "Jan 2026", date: "2026-01-31", electricity_kwh: 505000, coal_tonnes: 174, diesel_litres: 14600, freight_tkm: 242000 },
];

export interface LocalDatabaseState {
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

export function createInitialSeedState(): LocalDatabaseState {
  const activity_records: ActivityRecord[] = [];
  const emission_results: EmissionResult[] = [];

  const factorElec = SEED_EMISSION_FACTORS[0];
  const factorDiesel = SEED_EMISSION_FACTORS[1];
  const factorCoal = SEED_EMISSION_FACTORS[3];
  const factorFreight = SEED_EMISSION_FACTORS[4];

  MONTHLY_SEED_RAW.forEach((row, idx) => {
    const suffix = String(idx + 1).padStart(2, "0");

    // 1. Electricity (Scope 2)
    const elecActId = `77777777-0001-4000-8000-0000000000${suffix}`;
    activity_records.push({
      id: elecActId,
      company_id: DEMO_COMPANY_ID,
      facility_id: SEED_FACILITY.id,
      document_id: null,
      activity_type: "electricity",
      scope: "Scope 2",
      supplier_name: "GESCOM / BESCOM Industrial Grid Supply",
      billing_date: row.date,
      reporting_period: "FY 2025-26",
      month_label: row.month,
      quantity: row.electricity_kwh,
      unit: "kWh",
      notes: "Illustrative seeded EAF & rolling mill electricity consumption",
      is_user_confirmed: true,
      is_sample_data: true,
      created_at: `${row.date}T10:00:00.000Z`,
    });
    const elecKg = row.electricity_kwh * factorElec.factor_value;
    emission_results.push({
      id: `88888888-0001-4000-8000-0000000000${suffix}`,
      company_id: DEMO_COMPANY_ID,
      activity_record_id: elecActId,
      emission_factor_id: factorElec.id,
      activity_type: "electricity",
      fuel_or_source: factorElec.fuel_or_source,
      scope: "Scope 2",
      activity_quantity: row.electricity_kwh,
      activity_unit: "kWh",
      emission_factor_value: factorElec.factor_value,
      emission_factor_unit: factorElec.factor_unit,
      emission_factor_source: factorElec.source_name,
      is_factor_verified: factorElec.is_verified,
      is_factor_illustrative: factorElec.is_illustrative,
      emissions_kg_co2e: Number(elecKg.toFixed(4)),
      emissions_tco2e: Number((elecKg / 1000).toFixed(6)),
      reporting_period: "FY 2025-26",
      month_label: row.month,
      methodology_description: `${row.electricity_kwh} kWh × ${factorElec.factor_value} kg CO2e/kWh ÷ 1000`,
      calculation_status: "computed",
      is_sample_data: true,
      created_at: `${row.date}T10:00:00.000Z`,
    });

    // 2. Coal (Scope 1)
    const coalActId = `77777777-0002-4000-8000-0000000000${suffix}`;
    activity_records.push({
      id: coalActId,
      company_id: DEMO_COMPANY_ID,
      facility_id: SEED_FACILITY.id,
      document_id: null,
      activity_type: "coal",
      scope: "Scope 1",
      supplier_name: "Singareni / Karnataka Coal Depot",
      billing_date: row.date,
      reporting_period: "FY 2025-26",
      month_label: row.month,
      quantity: row.coal_tonnes,
      unit: "tonnes",
      notes: "Illustrative seeded thermal coal for billet reheating furnace",
      is_user_confirmed: true,
      is_sample_data: true,
      created_at: `${row.date}T10:05:00.000Z`,
    });
    const coalKg = row.coal_tonnes * factorCoal.factor_value;
    emission_results.push({
      id: `88888888-0002-4000-8000-0000000000${suffix}`,
      company_id: DEMO_COMPANY_ID,
      activity_record_id: coalActId,
      emission_factor_id: factorCoal.id,
      activity_type: "coal",
      fuel_or_source: factorCoal.fuel_or_source,
      scope: "Scope 1",
      activity_quantity: row.coal_tonnes,
      activity_unit: "tonnes",
      emission_factor_value: factorCoal.factor_value,
      emission_factor_unit: factorCoal.factor_unit,
      emission_factor_source: factorCoal.source_name,
      is_factor_verified: factorCoal.is_verified,
      is_factor_illustrative: factorCoal.is_illustrative,
      emissions_kg_co2e: Number(coalKg.toFixed(4)),
      emissions_tco2e: Number((coalKg / 1000).toFixed(6)),
      reporting_period: "FY 2025-26",
      month_label: row.month,
      methodology_description: `${row.coal_tonnes} tonnes × ${factorCoal.factor_value} kg CO2e/tonne ÷ 1000`,
      calculation_status: "computed",
      is_sample_data: true,
      created_at: `${row.date}T10:05:00.000Z`,
    });

    // 3. Diesel (Scope 1)
    const dieselActId = `77777777-0003-4000-8000-0000000000${suffix}`;
    activity_records.push({
      id: dieselActId,
      company_id: DEMO_COMPANY_ID,
      facility_id: SEED_FACILITY.id,
      document_id: null,
      activity_type: "diesel",
      scope: "Scope 1",
      supplier_name: "IndianOil Industrial Bulk Supply",
      billing_date: row.date,
      reporting_period: "FY 2025-26",
      month_label: row.month,
      quantity: row.diesel_litres,
      unit: "litres",
      notes: "Illustrative seeded DG backup & yard loader HSD fuel",
      is_user_confirmed: true,
      is_sample_data: true,
      created_at: `${row.date}T10:10:00.000Z`,
    });
    const dieselKg = row.diesel_litres * factorDiesel.factor_value;
    emission_results.push({
      id: `88888888-0003-4000-8000-0000000000${suffix}`,
      company_id: DEMO_COMPANY_ID,
      activity_record_id: dieselActId,
      emission_factor_id: factorDiesel.id,
      activity_type: "diesel",
      fuel_or_source: factorDiesel.fuel_or_source,
      scope: "Scope 1",
      activity_quantity: row.diesel_litres,
      activity_unit: "litres",
      emission_factor_value: factorDiesel.factor_value,
      emission_factor_unit: factorDiesel.factor_unit,
      emission_factor_source: factorDiesel.source_name,
      is_factor_verified: factorDiesel.is_verified,
      is_factor_illustrative: factorDiesel.is_illustrative,
      emissions_kg_co2e: Number(dieselKg.toFixed(4)),
      emissions_tco2e: Number((dieselKg / 1000).toFixed(6)),
      reporting_period: "FY 2025-26",
      month_label: row.month,
      methodology_description: `${row.diesel_litres} litres × ${factorDiesel.factor_value} kg CO2e/litre ÷ 1000`,
      calculation_status: "computed",
      is_sample_data: true,
      created_at: `${row.date}T10:10:00.000Z`,
    });

    // 4. Freight Transportation (Scope 3)
    const freightActId = `77777777-0004-4000-8000-0000000000${suffix}`;
    activity_records.push({
      id: freightActId,
      company_id: DEMO_COMPANY_ID,
      facility_id: SEED_FACILITY.id,
      document_id: null,
      activity_type: "transportation",
      scope: "Scope 3",
      supplier_name: "Deccan Logistics & Port Haulage",
      billing_date: row.date,
      reporting_period: "FY 2025-26",
      month_label: row.month,
      quantity: row.freight_tkm,
      unit: "tonne-km",
      notes: "Illustrative seeded domestic road haulage to export port",
      is_user_confirmed: true,
      is_sample_data: true,
      created_at: `${row.date}T10:15:00.000Z`,
    });
    const freightKg = row.freight_tkm * factorFreight.factor_value;
    emission_results.push({
      id: `88888888-0004-4000-8000-0000000000${suffix}`,
      company_id: DEMO_COMPANY_ID,
      activity_record_id: freightActId,
      emission_factor_id: factorFreight.id,
      activity_type: "transportation",
      fuel_or_source: factorFreight.fuel_or_source,
      scope: "Scope 3",
      activity_quantity: row.freight_tkm,
      activity_unit: "tonne-km",
      emission_factor_value: factorFreight.factor_value,
      emission_factor_unit: factorFreight.factor_unit,
      emission_factor_source: factorFreight.source_name,
      is_factor_verified: factorFreight.is_verified,
      is_factor_illustrative: factorFreight.is_illustrative,
      emissions_kg_co2e: Number(freightKg.toFixed(4)),
      emissions_tco2e: Number((freightKg / 1000).toFixed(6)),
      reporting_period: "FY 2025-26",
      month_label: row.month,
      methodology_description: `${row.freight_tkm} tonne-km × ${factorFreight.factor_value} kg CO2e/tonne-km ÷ 1000`,
      calculation_status: "computed",
      is_sample_data: true,
      created_at: `${row.date}T10:15:00.000Z`,
    });
  });

  return {
    company: SEED_COMPANY,
    facilities: [SEED_FACILITY],
    products: SEED_PRODUCTS,
    emission_factors: SEED_EMISSION_FACTORS,
    uploaded_documents: [],
    activity_records,
    emission_results,
    regulations: SEED_REGULATIONS,
    compliance_mappings: SEED_COMPLIANCE_MAPPINGS,
    reports: [],
    ai_interactions: [],
  };
}
