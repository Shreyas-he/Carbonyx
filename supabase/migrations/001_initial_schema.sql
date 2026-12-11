-- Verdantiq Initial PostgreSQL Schema & Company-Scoped Row Level Security
-- Reporting-assistance platform (does not certify official compliance)

create extension if not exists "pgcrypto";

-- Helper function for updated_at triggers
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. companies
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text not null,
  location text not null,
  country text not null default 'India',
  export_destination text,
  reporting_period text not null default 'FY 2025-26',
  cin_or_gstin text,
  is_sample_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 2. profiles (linked to auth.users and companies)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  full_name text not null,
  email text not null,
  role text not null default 'sustainability_manager' check (role in ('admin', 'sustainability_manager', 'analyst', 'viewer')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Helper function to resolve current authenticated user's company_id
create or replace function public.current_user_company_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select company_id from public.profiles where id = auth.uid() limit 1;
$$;

-- 3. facilities
create table if not exists public.facilities (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  location text not null,
  facility_type text not null,
  grid_region text not null default 'India - Southern Grid (Karnataka)',
  is_sample_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4. products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  facility_id uuid references public.facilities(id) on delete set null,
  name text not null,
  cn_code text,
  hs_code text,
  production_route text,
  annual_production_tonnes numeric(14, 4) not null default 0,
  unit text not null default 'tonnes',
  export_destination text,
  is_sample_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 5. emission_factors (global verified/illustrative library or company-specific overrides)
create table if not exists public.emission_factors (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete cascade,
  activity_type text not null,
  fuel_or_source text not null,
  scope text not null check (scope in ('Scope 1', 'Scope 2', 'Scope 3')),
  unit text not null,
  factor_value numeric(14, 6) not null,
  factor_unit text not null,
  source_name text not null,
  source_year integer not null default 2025,
  region text not null default 'India',
  is_verified boolean not null default false,
  is_illustrative boolean not null default true,
  methodology_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 6. uploaded_documents
create table if not exists public.uploaded_documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  facility_id uuid references public.facilities(id) on delete set null,
  uploaded_by uuid references public.profiles(id) on delete set null,
  file_name text not null,
  mime_type text not null,
  file_size_bytes bigint not null default 0,
  storage_bucket text not null default 'company-documents',
  storage_path text not null,
  document_type text not null,
  extraction_mode text not null default 'gemini' check (extraction_mode in ('gemini', 'demo_fallback', 'manual')),
  extraction_status text not null default 'extracted' check (extraction_status in ('pending', 'extracted', 'confirmed', 'failed')),
  extracted_json jsonb,
  verified_json jsonb,
  missing_or_uncertain_fields jsonb default '[]'::jsonb,
  is_user_confirmed boolean not null default false,
  confirmed_at timestamptz,
  is_sample_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 7. activity_records
create table if not exists public.activity_records (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  facility_id uuid references public.facilities(id) on delete set null,
  document_id uuid references public.uploaded_documents(id) on delete set null,
  activity_type text not null,
  scope text not null check (scope in ('Scope 1', 'Scope 2', 'Scope 3')),
  supplier_name text,
  billing_date date,
  reporting_period text not null,
  month_label text,
  quantity numeric(16, 4) not null default 0,
  unit text not null,
  notes text,
  is_user_confirmed boolean not null default false,
  is_sample_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 8. emission_results
create table if not exists public.emission_results (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  activity_record_id uuid not null references public.activity_records(id) on delete cascade,
  emission_factor_id uuid references public.emission_factors(id) on delete set null,
  scope text not null check (scope in ('Scope 1', 'Scope 2', 'Scope 3')),
  activity_quantity numeric(16, 4) not null,
  activity_unit text not null,
  emission_factor_value numeric(14, 6) not null,
  emission_factor_unit text not null,
  emission_factor_source text not null,
  is_factor_verified boolean not null default false,
  is_factor_illustrative boolean not null default true,
  emissions_kg_co2e numeric(16, 4) not null,
  emissions_tco2e numeric(16, 6) not null,
  reporting_period text not null,
  methodology_description text not null,
  calculation_status text not null default 'computed' check (calculation_status in ('computed', 'missing_quantity', 'unknown_factor')),
  is_sample_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 9. regulations (curated reference data, readable by authenticated users or company-scoped)
create table if not exists public.regulations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete cascade,
  framework text not null check (framework in ('EU CBAM', 'SEBI BRSR', 'India CCTS')),
  code text not null,
  title text not null,
  summary text not null,
  applicability_criteria text not null,
  required_data_points jsonb not null default '[]'::jsonb,
  source_citation text not null,
  effective_period text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 10. compliance_mappings
create table if not exists public.compliance_mappings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  regulation_id uuid not null references public.regulations(id) on delete cascade,
  framework text not null check (framework in ('EU CBAM', 'SEBI BRSR', 'India CCTS')),
  applicability_status text not null check (applicability_status in ('applicable', 'partially_applicable', 'review_needed', 'not_applicable')),
  readiness_status text not null check (readiness_status in ('data_available', 'partial_data', 'missing_data')),
  missing_fields jsonb not null default '[]'::jsonb,
  notes text,
  is_sample_data boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 11. reports
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  created_by uuid references public.profiles(id) on delete set null,
  title text not null,
  reporting_period text not null,
  status text not null default 'draft' check (status in ('draft', 'reviewed')),
  total_emissions_tco2e numeric(16, 4) not null default 0,
  scope1_tco2e numeric(16, 4) not null default 0,
  scope2_tco2e numeric(16, 4) not null default 0,
  scope3_tco2e numeric(16, 4) not null default 0,
  executive_summary text not null,
  report_payload jsonb not null default '{}'::jsonb,
  includes_sample_data boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 12. ai_interactions
create table if not exists public.ai_interactions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  interaction_type text not null check (interaction_type in ('document_extraction', 'emission_analysis', 'gap_detection', 'regulatory_qa', 'recommendations', 'report_summary')),
  prompt text not null,
  response_json jsonb not null,
  model_used text not null,
  mode text not null default 'gemini' check (mode in ('gemini', 'demo_fallback')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Attach updated_at triggers to all 12 tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'companies', 'profiles', 'facilities', 'products',
    'emission_factors', 'uploaded_documents', 'activity_records',
    'emission_results', 'regulations', 'compliance_mappings',
    'reports', 'ai_interactions'
  ]
  loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', tbl, tbl);
    execute format('create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();', tbl, tbl);
  end loop;
end $$;

-- Enable Row Level Security (RLS) on every table
alter table public.companies enable row level security;
alter table public.profiles enable row level security;
alter table public.facilities enable row level security;
alter table public.products enable row level security;
alter table public.emission_factors enable row level security;
alter table public.uploaded_documents enable row level security;
alter table public.activity_records enable row level security;
alter table public.emission_results enable row level security;
alter table public.regulations enable row level security;
alter table public.compliance_mappings enable row level security;
alter table public.reports enable row level security;
alter table public.ai_interactions enable row level security;

-- Company-scoped RLS policies
create policy "companies_select_own" on public.companies
  for select using (id = public.current_user_company_id());

create policy "companies_update_own" on public.companies
  for update using (id = public.current_user_company_id());

create policy "profiles_select_own_company" on public.profiles
  for select using (company_id = public.current_user_company_id());

create policy "profiles_update_self" on public.profiles
  for update using (id = auth.uid());

create policy "facilities_company_all" on public.facilities
  for all using (company_id = public.current_user_company_id())
  with check (company_id = public.current_user_company_id());

create policy "products_company_all" on public.products
  for all using (company_id = public.current_user_company_id())
  with check (company_id = public.current_user_company_id());

-- Emission factors: allow reading global defaults (company_id is null) or company-owned factors; restrict writes to own company
create policy "emission_factors_select_company_or_global" on public.emission_factors
  for select using (company_id is null or company_id = public.current_user_company_id());

create policy "emission_factors_write_company" on public.emission_factors
  for all using (company_id = public.current_user_company_id())
  with check (company_id = public.current_user_company_id());

create policy "uploaded_documents_company_all" on public.uploaded_documents
  for all using (company_id = public.current_user_company_id())
  with check (company_id = public.current_user_company_id());

create policy "activity_records_company_all" on public.activity_records
  for all using (company_id = public.current_user_company_id())
  with check (company_id = public.current_user_company_id());

create policy "emission_results_company_all" on public.emission_results
  for all using (company_id = public.current_user_company_id())
  with check (company_id = public.current_user_company_id());

create policy "regulations_select_company_or_global" on public.regulations
  for select using (company_id is null or company_id = public.current_user_company_id());

create policy "regulations_write_company" on public.regulations
  for all using (company_id = public.current_user_company_id())
  with check (company_id = public.current_user_company_id());

create policy "compliance_mappings_company_all" on public.compliance_mappings
  for all using (company_id = public.current_user_company_id())
  with check (company_id = public.current_user_company_id());

create policy "reports_company_all" on public.reports
  for all using (company_id = public.current_user_company_id())
  with check (company_id = public.current_user_company_id());

create policy "ai_interactions_company_all" on public.ai_interactions
  for all using (company_id = public.current_user_company_id())
  with check (company_id = public.current_user_company_id());

-- Private Storage bucket for uploaded documents (never public)
insert into storage.buckets (id, name, public)
values ('company-documents', 'company-documents', false)
on conflict (id) do update set public = false;

-- Storage RLS scoped by company_id prefix: "<company_id>/<filename>"
create policy "company_docs_select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'company-documents'
    and (storage.foldername(name))[1] = public.current_user_company_id()::text
  );

create policy "company_docs_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'company-documents'
    and (storage.foldername(name))[1] = public.current_user_company_id()::text
  );

create policy "company_docs_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'company-documents'
    and (storage.foldername(name))[1] = public.current_user_company_id()::text
  );
