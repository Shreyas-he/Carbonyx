import { createServerClient } from "@supabase/ssr";
import { createClient, type RealtimeClientOptions } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { normalizeSupabaseUrl } from "@/lib/supabase/url";

class ServerNoopWebSocket {
  constructor() {
    throw new Error("Realtime WebSocket transport is disabled in server-side Node 20 context.");
  }
}

function getRealtimeOptions(): RealtimeClientOptions | undefined {
  if (typeof globalThis.WebSocket !== "undefined") {
    return undefined;
  }
  return {
    // Fallback constructor prevents @supabase/realtime-js from throwing on Node 20 without native WebSocket
    transport: ServerNoopWebSocket as unknown as RealtimeClientOptions["transport"],
  };
}

export function isSupabaseServerConfigured(): boolean {
  return Boolean(
    normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export async function createServerSupabaseClient() {
  const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  const cookieStore = await cookies();
  const realtime = getRealtimeOptions();

  return createServerClient(url, anonKey, {
    ...(realtime ? { realtime } : {}),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where mutating cookies is not allowed.
        }
      },
    },
  });
}

/**
 * Strictly server-side admin client (uses SUPABASE_SERVICE_ROLE_KEY).
 * Never import this file in any "use client" module.
 */
export function createAdminSupabaseClient() {
  const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return null;
  }

  const realtime = getRealtimeOptions();

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    ...(realtime ? { realtime } : {}),
  });
}
