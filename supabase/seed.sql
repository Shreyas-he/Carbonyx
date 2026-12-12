-- Carbonnyx Seed Data for Demo Company: Bhadravati Steel Manufacturing Ltd.
-- All activity and compliance figures below are ILLUSTRATIVE SAMPLE DATA for FY 2025-26.

insert into public.companies (id, name, industry, location, country, export_destination, reporting_period, cin_or_gstin, is_sample_data)
values (
  '11111111-1111-4111-8111-111111111111',
  'Bhadravati Steel Manufacturing Ltd.',
  'Steel Manufacturing',
  'Ballari, Karnataka, India',
  'India',
  'Germany',
  'FY 2025-26',
  '29AABCA1234F1Z5 (Illustrative)',
  true
)
on conflict (id) do nothing;

insert into public.facilities (id, company_id, name, location, facility_type, grid_region, is_sample_data)
values (
  '22222222-2222-4222-8222-222222222221',
  '11111111-1111-4111-8111-111111111111',
  'Ballari Electric Arc & Rolling Plant',
  'Ballari, Karnataka, India',
  'Secondary Steelmaking & Rolling Mill',
  'India - Southern Grid (CEA)',
  true
)
on conflict (id) do nothing;

insert into public.products (id, company_id, facility_id, name, cn_code, hs_code, production_route, annual_production_tonnes, unit, export_destination, is_sample_data)
values
  (
    '33333333-3333-4333-8333-333333333301',
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222221',
    'Hot-Rolled Alloy Steel Bars',
    '7228 30 20',
    '722830',
    'Electric Arc Furnace (EAF) + Ladle Refining',
    18500.0000,
    'tonnes',
    'Germany',
    true
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222221',
    'Cold-Drawn Carbon Steel Wire Rods',
    '7213 91 10',
    '721391',
    'EAF Billet Reheating & Wire Drawing',
    6500.0000,
    'tonnes',
    'Germany',
    true
  )
on conflict (id) do nothing;

-- Emission Factors (Verified India CEA / IPCC reference factors vs Illustrative placeholders clearly marked)
insert into public.emission_factors (id, company_id, activity_type, fuel_or_source, scope, unit, factor_value, factor_unit, source_name, source_year, region, is_verified, is_illustrative, methodology_notes)
values
  (
    '44444444-4444-4444-8444-444444444401',
    null,
    'electricity',
    'Grid Electricity (Karnataka / India National Grid)',
    'Scope 2',
    'kWh',
    0.716000,
    'kg CO2e/kWh',
    'CEA CO2 Baseline Database v19.0 (Weighted Average Grid Factor)',
    2024,
    'India',
    true,
    false,
    'Location-based Scope 2 grid electricity factor published by Central Electricity Authority (CEA), India.'
  ),
  (
    '44444444-4444-4444-8444-444444444402',
    null,
    'diesel',
    'High Speed Diesel (Stationary & Backup DG Sets)',
    'Scope 1',
    'litres',
    2.680000,
    'kg CO2e/litre',
    'IPCC 2006 / MoEFCC India Default Diesel Factor',
    2024,
    'India',
    true,
    false,
    'Direct combustion Scope 1 factor for industrial diesel generators and mobile plant equipment.'
  ),
  (
    '44444444-4444-4444-8444-444444444403',
    null,
    'petrol',
    'Motor Gasoline / Petrol (Plant Fleet)',
    'Scope 1',
    'litres',
    2.310000,
    'kg CO2e/litre',
    'IPCC 2006 / DEFRA Illustrative Reference',
    2024,
    'India',
    false,
    true,
    'Illustrative mobile combustion factor pending plant-specific fuel density test.'
  ),
  (
    '44444444-4444-4444-8444-444444444404',
    null,
    'coal',
    'Bituminous / Thermal Coal (Reheating & Direct Reduction)',
    'Scope 1',
    'tonnes',
    2420.000000,
    'kg CO2e/tonne',
    'IPCC 2006 Stationary Combustion (Illustrative Default NCV)',
    2024,
    'India',
    false,
    true,
    'Illustrative placeholder factor pending coal proximate/ultimate lab analysis (NCV & carbon content).'
  ),
  (
    '44444444-4444-4444-8444-444444444405',
    null,
    'transportation',
    'Road Freight Transport (Heavy Duty Diesel Truck)',
    'Scope 3',
    'tonne-km',
    0.105000,
    'kg CO2e/tonne-km',
    'India GHG Program Road Freight Illustrative Factor',
    2024,
    'India',
    false,
    true,
    'Illustrative Scope 3 downstream/upstream freight factor from Ballari plant to Mumbai/Mundra port.'
  )
on conflict (id) do nothing;

-- Curated Regulatory References (EU CBAM, SEBI BRSR, India CCTS)
insert into public.regulations (id, company_id, framework, code, title, summary, applicability_criteria, required_data_points, source_citation, effective_period)
values
  (
    '55555555-5555-4555-8555-555555555501',
    null,
    'EU CBAM',
    'EU Reg 2023/956',
    'EU Carbon Border Adjustment Mechanism — Iron & Steel Embedded Emissions',
    'Requires EU importers of covered iron and steel CN codes (e.g., 7213, 7228) to report verified direct and indirect embedded emissions, production routes, and precursor inputs.',
    'Applicable to exporters shipping covered CN codes (Annex I iron & steel) into EU customs territory such as Germany.',
    '["CN code & product classification", "Production route (EAF/BF-BOF)", "Installation-level direct fuel & electricity", "Precursor scrap/ferroalloy embedded emissions", "Carbon price paid in country of origin"]'::jsonb,
    'European Parliament & Council Regulation (EU) 2023/956 & Implementing Regulation (EU) 2023/1773',
    'Transitional 2023-2025; Definitive regime 2026+'
  ),
  (
    '55555555-5555-4555-8555-555555555502',
    null,
    'SEBI BRSR',
    'SEBI BRSR Principle 6',
    'SEBI Business Responsibility and Sustainability Reporting — Environment',
    'Principle 6 requires disclosures on total energy consumption, energy intensity, Scope 1 & Scope 2 GHG emissions, water withdrawal/consumption, waste generation, and environmental initiatives.',
    'Mandatory for top 1,000 listed Indian entities by market capitalization; increasingly adopted across Tier-1 supply chains.',
    '["Total energy consumption (renewable & non-renewable)", "Scope 1 and Scope 2 GHG emissions", "GHG emission intensity per rupee/tonne", "Water withdrawal & discharge", "Hazardous & non-hazardous waste recovery"]'::jsonb,
    'SEBI Circular SEBI/HO/CFD/CFD-SEC-2/P/CIR/2023/122 (BRSR Core Framework)',
    'FY 2023-24 onwards'
  ),
  (
    '55555555-5555-4555-8555-555555555503',
    null,
    'India CCTS',
    'MoP CCTS 2023 / BEE',
    'India Carbon Credit Trading Scheme — Obligated Steel Sector Intensity Targets',
    'Establishes GHG emission intensity targets (tCO2e per tonne of equivalent product) for energy-intensive sectors including Iron & Steel, administered by the Bureau of Energy Efficiency (BEE).',
    'Applies to designated/obligated industrial consumers meeting BEE threshold energy consumption in India.',
    '["Sector & sub-sector classification", "Gate-to-gate GHG emission intensity (tCO2e/t)", "Verified annual production volume", "Assigned GEI target vs achieved GEI", "Carbon Credit Certificates (CCCs) issued/surrendered"]'::jsonb,
    'Ministry of Power Notification S.O. 2825(E) — Carbon Credit Trading Scheme, 2023 & BEE Detailed Procedure',
    '2025-26 Compliance Cycles'
  )
on conflict (id) do nothing;

-- Compliance Mappings for Bhadravati Steel Manufacturing Ltd. (Illustrative)
insert into public.compliance_mappings (id, company_id, regulation_id, framework, applicability_status, readiness_status, missing_fields, notes, is_sample_data)
values
  (
    '66666666-6666-4666-8666-666666666601',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-555555555501',
    'EU CBAM',
    'applicable',
    'partial_data',
    '["Precursor ferroalloy & DRI embedded emissions", "Actual coal lab NCV / carbon content test", "Accredited verifier sign-off (not provided by Verdantiq)"]'::jsonb,
    'Direct exports to Germany (CN 7228, 7213) fall under Annex I steel scope. Basic Scope 1/2 logs alone do not satisfy official CBAM methodology.',
    true
  ),
  (
    '66666666-6666-4666-8666-666666666602',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-555555555502',
    'SEBI BRSR',
    'review_needed',
    'partial_data',
    '["Water withdrawal & consumption logs", "Hazardous/slag waste disposal records", "Renewable energy PPA split"]'::jsonb,
    'Private entity, preparing BRSR Principle 6 aligned data for OEM/listed customer supply-chain requests.',
    true
  ),
  (
    '66666666-6666-4666-8666-666666666603',
    '11111111-1111-4111-8111-111111111111',
    '55555555-5555-4555-8555-555555555503',
    'India CCTS',
    'review_needed',
    'partial_data',
    '["Official BEE designated consumer threshold confirmation", "Assigned GEI target baseline"]'::jsonb,
    'Tracks gate-to-gate emission intensity (tCO2e/tonne steel) to prepare for potential CCTS compliance.',
    true
  )
on conflict (id) do nothing;
