# CARBONYX

**AI-assisted carbon accounting for manufacturers and exporters.**

CARBONYX turns environmental documents into reviewable activity records, calculates greenhouse gas emissions using a deterministic TypeScript engine, and brings results together in dashboards and draft reports. Built during the MLH x Google Gemini hackathon.

[Original team repository](https://github.com/drax4git/Carbonyx) · [Local setup](#local-setup) · [Architecture](#architecture)

> **Scope:** CARBONYX supports reporting preparation. It does not provide official certification or guarantee compliance with EU CBAM, SEBI BRSR or India CCTS requirements.

## Features

- **Document intelligence** — Upload PDF or image bills and invoices. Gemini extracts structured fields for human review and correction.
- **Carbon calculator** — Convert activity quantities and apply emission factors in TypeScript, retaining methodology and factor references.
- **Emissions dashboard** — Explore Scope 1, 2 and 3 trends, key metrics and major sources.
- **AI assistant** — Ask questions grounded in stored calculations and curated regulatory references.
- **Draft reports** — Preview and export PDF summaries for review.
- **Data management** — Supabase provides authentication, PostgreSQL storage and company-scoped access policies.

## Architecture

```mermaid
flowchart TD
  U[User] --> UI[Next.js interface]
  UI --> API[Next.js route handlers]
  API --> AI[Gemini document extraction]
  AI --> R[Human review]
  R --> C[TypeScript carbon engine]
  C --> DB[Supabase PostgreSQL]
  API --> S[Supabase Storage]
  DB --> D[Dashboard and draft reports]
  DB --> A[AI assistant]
```

The calculation engine uses activity data and emission factors. AI assists with extraction and analysis, while the engine performs the arithmetic.

## Technology

| Layer | Tools |
| --- | --- |
| Interface | Next.js App Router, React, TypeScript, Tailwind CSS |
| Visualization | Recharts, Framer Motion |
| Server | Next.js route handlers, Zod |
| Data and authentication | Supabase PostgreSQL, Auth, Storage, row-level security |
| AI | Google Gemini API |
| Reports and tests | pdf-lib, Vitest |

## Local setup

### Prerequisites

- Node.js 20 or newer and npm
- A Supabase project for persistent data and authentication
- A Gemini API key for live AI extraction

### 1. Install dependencies

```bash
git clone https://github.com/Shreyas-he/Carbonyx.git
cd Carbonyx
npm ci
cp .env.example .env.local
```

### 2. Configure environment variables

Set the following values in `.env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only administrative key |
| `GEMINI_API_KEY` | Server-only Gemini API key |
| `NEXT_PUBLIC_DEMO_COMPANY_ID` | Optional seeded demo company ID |

Keep server-only keys out of client code and version control. The application includes demo data and fallback behavior for unconfigured services.

### 3. Initialize the database

Run `supabase/migrations/001_initial_schema.sql` followed by `supabase/seed.sql` in the Supabase SQL Editor. Review the SQL before running it against an existing project.

### 4. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Try the workflow

1. Open **Documents** and upload a sample PDF from `public/samples/`.
2. Review the extracted fields and confirm the activity data.
3. Open **Calculator** to review emission calculations and factor details.
4. Explore **Dashboard**, ask a question in **Assistant**, and export a draft from **Reports**.

## Quality checks

```bash
npm run lint
npm test
npm run build
```

## Project structure

```text
src/app/             Pages and API routes
src/components/      Interface and layout components
src/lib/carbon/     Deterministic calculation engine and tests
src/lib/gemini/     Gemini integration
src/lib/data/       Data access and sample data
src/lib/pdf/        PDF report generation
src/lib/supabase/   Supabase clients
supabase/           Database migration and seed SQL
public/samples/     Sample documents
```

## Attribution

This repository is a fork of the [original CARBONYX team project](https://github.com/drax4git/Carbonyx), created for the MLH x Google Gemini hackathon. The upstream commit history is preserved. This fork is maintained by [Shreyas H E](https://github.com/Shreyas-he).

See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance and [SECURITY.md](SECURITY.md) for security reporting.
