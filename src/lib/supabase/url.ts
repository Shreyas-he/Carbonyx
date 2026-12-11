export function normalizeSupabaseUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    // Supabase base project URL is always the origin (e.g. https://<ref>.supabase.co).
    // Stripping accidental paths like /rest/v1/ prevents "Invalid path specified in request URL".
    return parsed.origin;
  } catch {
    return trimmed.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
  }
}
