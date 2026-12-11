import { PrototypePage } from "@/components/layout/PrototypePage";

export default function SettingsPage() {
  return (
    <PrototypePage
      title="Workspace Settings & Integrations"
      framework="Configuration"
      description="Prototype settings panel for Supabase project connection, private storage bucket status, and Gemini API configuration."
      highlights={[
        "Server-only Credentials: GEMINI_API_KEY and SUPABASE_SERVICE_ROLE_KEY are strictly confined to Next.js server routes",
        "Private Storage: Uploaded utility bills and invoices are written to private bucket company-documents",
        "Fallback Safety: Missing or unreachable API keys automatically activate clearly-labelled Demo Mode",
      ]}
    />
  );
}
