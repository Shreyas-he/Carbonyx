import type {
  DocumentActivityType,
  EmissionFactor,
  EmissionResult,
  EmissionScope,
} from "@/types/verdantiq";

export interface DeterministicCalculationInput {
  companyId: string;
  activityRecordId: string;
  activityType: DocumentActivityType;
  quantity: number | null | undefined;
  unit: string;
  reportingPeriod: string;
  monthLabel: string;
  factors: EmissionFactor[];
  preferredFactorId?: string;
  isSampleData?: boolean;
}

export interface DeterministicCalculationOutput {
  status: "computed" | "missing_quantity" | "unknown_factor";
  emissionsKgCo2e: number;
  emissionsTco2e: number;
  scope: EmissionScope;
  factorUsed: EmissionFactor | null;
  methodologyDescription: string;
  emissionResult: Omit<EmissionResult, "id" | "created_at">;
}

const DEFAULT_SCOPE_BY_ACTIVITY: Record<DocumentActivityType, EmissionScope> = {
  electricity: "Scope 2",
  diesel: "Scope 1",
  petrol: "Scope 1",
  coal: "Scope 1",
  production: "Scope 1",
  transportation: "Scope 3",
  other: "Scope 3",
};

/**
 * Normalizes unit strings so common variations (e.g. "kWh", "kwh", "MWh", "L", "litre", "MT")
 * convert deterministically to the emission factor's denominator unit.
 */
export function convertQuantityToFactorUnit(
  quantity: number,
  fromUnitRaw: string,
  toUnitRaw: string
): { convertedQuantity: number; conversionNote: string | null } | null {
  const from = fromUnitRaw.trim().toLowerCase();
  const to = toUnitRaw.trim().toLowerCase();

  if (from === to) {
    return { convertedQuantity: quantity, conversionNote: null };
  }

  // Energy conversions
  if (from === "mwh" && to === "kwh") {
    return {
      convertedQuantity: quantity * 1000,
      conversionNote: "Converted 1 MWh = 1,000 kWh",
    };
  }
  if (from === "kwh" && to === "mwh") {
    return {
      convertedQuantity: quantity / 1000,
      conversionNote: "Converted 1,000 kWh = 1 MWh",
    };
  }

  // Volume conversions (litres)
  const litreAliases = new Set(["l", "ltr", "ltrs", "liter", "liters", "litre", "litres"]);
  if (litreAliases.has(from) && litreAliases.has(to)) {
    return { convertedQuantity: quantity, conversionNote: null };
  }
  if ((from === "kl" || from === "kilolitre" || from === "kilolitres") && litreAliases.has(to)) {
    return {
      convertedQuantity: quantity * 1000,
      conversionNote: "Converted 1 kL = 1,000 litres",
    };
  }

  // Mass conversions (tonnes / kg)
  const tonneAliases = new Set(["t", "mt", "tonne", "tonnes", "metric ton", "metric tonnes"]);
  if (tonneAliases.has(from) && tonneAliases.has(to)) {
    return { convertedQuantity: quantity, conversionNote: null };
  }
  if (from === "kg" && tonneAliases.has(to)) {
    return {
      convertedQuantity: quantity / 1000,
      conversionNote: "Converted 1,000 kg = 1 tonne",
    };
  }

  // Freight conversions
  const tkmAliases = new Set(["tkm", "tonne-km", "ton-km", "tonne km"]);
  if (tkmAliases.has(from) && tkmAliases.has(to)) {
    return { convertedQuantity: quantity, conversionNote: null };
  }

  return null;
}

/**
 * Pure deterministic carbon accounting engine.
 * Formula: Emissions (kg CO2e) = Normalized Activity Data × Emission Factor
 *          Emissions (tCO2e)   = Emissions (kg CO2e) / 1000
 *
 * Strictly zero network / AI calls.
 */
export function calculateEmissionsDeterministic(
  input: DeterministicCalculationInput
): DeterministicCalculationOutput {
  const defaultScope = DEFAULT_SCOPE_BY_ACTIVITY[input.activityType] ?? "Scope 3";
  const rawQuantity = input.quantity;

  // 1. Guard missing, null, NaN, or zero quantity
  if (
    rawQuantity === null ||
    rawQuantity === undefined ||
    Number.isNaN(rawQuantity) ||
    rawQuantity <= 0
  ) {
    const methodology =
      "No positive activity quantity provided (quantity <= 0 or missing). Deterministic output set to 0 tCO2e.";
    return {
      status: "missing_quantity",
      emissionsKgCo2e: 0,
      emissionsTco2e: 0,
      scope: defaultScope,
      factorUsed: null,
      methodologyDescription: methodology,
      emissionResult: {
        company_id: input.companyId,
        activity_record_id: input.activityRecordId,
        emission_factor_id: null,
        activity_type: input.activityType,
        fuel_or_source: `${input.activityType} (missing quantity)`,
        scope: defaultScope,
        activity_quantity: 0,
        activity_unit: input.unit || "unit",
        emission_factor_value: 0,
        emission_factor_unit: "kg CO2e/unit",
        emission_factor_source: "N/A",
        is_factor_verified: false,
        is_factor_illustrative: true,
        emissions_kg_co2e: 0,
        emissions_tco2e: 0,
        reporting_period: input.reportingPeriod,
        month_label: input.monthLabel,
        methodology_description: methodology,
        calculation_status: "missing_quantity",
        is_sample_data: Boolean(input.isSampleData),
      },
    };
  }

  // 2. Resolve emission factor deterministically
  const factor =
    (input.preferredFactorId
      ? input.factors.find((f) => f.id === input.preferredFactorId)
      : undefined) ??
    input.factors.find(
      (f) => f.activity_type.toLowerCase() === input.activityType.toLowerCase()
    ) ??
    null;

  if (!factor) {
    const methodology = `No emission factor configured for activity type "${input.activityType}" (unit: ${input.unit}).`;
    return {
      status: "unknown_factor",
      emissionsKgCo2e: 0,
      emissionsTco2e: 0,
      scope: defaultScope,
      factorUsed: null,
      methodologyDescription: methodology,
      emissionResult: {
        company_id: input.companyId,
        activity_record_id: input.activityRecordId,
        emission_factor_id: null,
        activity_type: input.activityType,
        fuel_or_source: `${input.activityType} (factor unavailable)`,
        scope: defaultScope,
        activity_quantity: rawQuantity,
        activity_unit: input.unit,
        emission_factor_value: 0,
        emission_factor_unit: `kg CO2e/${input.unit}`,
        emission_factor_source: "Unknown / Unmapped Emission Factor",
        is_factor_verified: false,
        is_factor_illustrative: true,
        emissions_kg_co2e: 0,
        emissions_tco2e: 0,
        reporting_period: input.reportingPeriod,
        month_label: input.monthLabel,
        methodology_description: methodology,
        calculation_status: "unknown_factor",
        is_sample_data: Boolean(input.isSampleData),
      },
    };
  }

  // 3. Unit normalization
  const converted = convertQuantityToFactorUnit(rawQuantity, input.unit, factor.unit);
  if (!converted) {
    const methodology = `Incompatible unit "${input.unit}" for emission factor expecting "${factor.unit}".`;
    return {
      status: "unknown_factor",
      emissionsKgCo2e: 0,
      emissionsTco2e: 0,
      scope: factor.scope,
      factorUsed: factor,
      methodologyDescription: methodology,
      emissionResult: {
        company_id: input.companyId,
        activity_record_id: input.activityRecordId,
        emission_factor_id: factor.id,
        activity_type: input.activityType,
        fuel_or_source: factor.fuel_or_source,
        scope: factor.scope,
        activity_quantity: rawQuantity,
        activity_unit: input.unit,
        emission_factor_value: factor.factor_value,
        emission_factor_unit: factor.factor_unit,
        emission_factor_source: factor.source_name,
        is_factor_verified: factor.is_verified,
        is_factor_illustrative: factor.is_illustrative,
        emissions_kg_co2e: 0,
        emissions_tco2e: 0,
        reporting_period: input.reportingPeriod,
        month_label: input.monthLabel,
        methodology_description: methodology,
        calculation_status: "unknown_factor",
        is_sample_data: Boolean(input.isSampleData),
      },
    };
  }

  // 4. Deterministic Multiplication: Emissions = Activity Data × Emission Factor
  const emissionsKgCo2e = Number(
    (converted.convertedQuantity * factor.factor_value).toFixed(4)
  );
  const emissionsTco2e = Number((emissionsKgCo2e / 1000).toFixed(6));

  const conversionClause = converted.conversionNote
    ? ` (${converted.conversionNote})`
    : "";
  const methodologyDescription =
    `${converted.convertedQuantity.toLocaleString("en-US")} ${factor.unit} × ` +
    `${factor.factor_value} ${factor.factor_unit} = ${emissionsKgCo2e.toLocaleString("en-US")} kg CO2e ` +
    `(${emissionsTco2e.toFixed(3)} tCO2e)${conversionClause}. Factor source: ${factor.source_name}.`;

  return {
    status: "computed",
    emissionsKgCo2e,
    emissionsTco2e,
    scope: factor.scope,
    factorUsed: factor,
    methodologyDescription,
    emissionResult: {
      company_id: input.companyId,
      activity_record_id: input.activityRecordId,
      emission_factor_id: factor.id,
      activity_type: input.activityType,
      fuel_or_source: factor.fuel_or_source,
      scope: factor.scope,
      activity_quantity: converted.convertedQuantity,
      activity_unit: factor.unit,
      emission_factor_value: factor.factor_value,
      emission_factor_unit: factor.factor_unit,
      emission_factor_source: factor.source_name,
      is_factor_verified: factor.is_verified,
      is_factor_illustrative: factor.is_illustrative,
      emissions_kg_co2e: emissionsKgCo2e,
      emissions_tco2e: emissionsTco2e,
      reporting_period: input.reportingPeriod,
      month_label: input.monthLabel,
      methodology_description: methodologyDescription,
      calculation_status: "computed",
      is_sample_data: Boolean(input.isSampleData),
    },
  };
}
