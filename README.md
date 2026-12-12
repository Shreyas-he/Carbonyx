# Carbonyx

**Environmental Intelligence, Powered by AI** — Carbon accounting, multimodal document intelligence, deterministic GHG calculation, and regulatory reporting preparation (`EU CBAM`, `SEBI BRSR`, `India CCTS`) for Indian manufacturers and exporters.

> **Compliance Notice:** Carbonyx is a reporting-assistance platform for pre-audit preparation. It does not provide official government certification or guarantee regulatory compliance.

## Core Workflow

1. **Document Intelligence (`/documents`)**: Upload utility bills, fuel invoices, coal logs, or freight records (PDF/Image). Gemini extracts structured fields into an editable human-in-the-loop verification form (with Demo Mode fallback when an API key is unavailable).
2. **Deterministic Carbon Engine (`/calculator`)**: Pure TypeScript calculation (`Emissions = Activity Data × Emission Factor`) persists activity data, factor sources, and methodology without AI arithmetic.
3. **Dashboard (`/dashboard`)**: Real-time KPIs, Scope 1/2/3 monthly trend charts, major emission sources, and regulatory readiness snapshot.
4. **Gemini AI Assistant (`/assistant`)**: Grounded conversational analysis over stored database calculations and curated regulatory references.
5. **Draft PDF Reports (`/reports`)**: In-app summary & live PDF preview plus downloadable PDF export via `pdf-lib`.

## Tech Stack

- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS, Recharts, Framer Motion, `@paper-design/shaders`
- **Backend & Auth**: Next.js Route Handlers, Zod validation, Supabase PostgreSQL, Supabase Auth, Private Supabase Storage (`company-documents`) with company-scoped Row Level Security
- **AI**: Google Gemini API (`@google/genai`) with structured JSON outputs

## Local Setup

1. Copy `.env.example` to `.env.local` and set:
   - `GEMINI_API_KEY` (server-side only)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-side only)
2. Run `supabase/migrations/001_initial_schema.sql` and `supabase/seed.sql` in your Supabase SQL Editor.
3. Install dependencies and start the server:

```bash
npm install
npm run dev
```

## Verification

```bash
npm run lint
npm run build
npm test
```
