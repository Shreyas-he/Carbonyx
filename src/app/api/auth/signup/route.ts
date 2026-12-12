import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { DEMO_COMPANY_ID } from "@/lib/data/seed-data";

const SignupSchema = z.object({
  email: z.string().email("Please enter a valid work email."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  fullName: z.string().trim().max(120).optional(),
});

export async function POST(req: Request) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase Admin credentials are not configured. Use the Demo Workspace button below.",
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = SignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Unable to initialize Supabase admin client." },
        { status: 500 }
      );
    }

    const { email, password } = parsed.data;
    const derivedName =
      parsed.data.fullName && parsed.data.fullName.length > 0
        ? parsed.data.fullName
        : email.split("@")[0];

    // Create pre-confirmed user so no confirmation link email is sent
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: derivedName },
    });

    if (createErr || !created.user) {
      return NextResponse.json(
        { error: createErr?.message || "Could not create user account." },
        { status: 400 }
      );
    }

    const companyId = process.env.NEXT_PUBLIC_DEMO_COMPANY_ID || DEMO_COMPANY_ID;
    const { error: profileErr } = await admin.from("profiles").upsert(
      {
        id: created.user.id,
        company_id: companyId,
        full_name: derivedName,
        email,
        role: "sustainability_manager",
      },
      { onConflict: "id" }
    );

    if (profileErr) {
      return NextResponse.json(
        { error: `Account created, but profile setup failed: ${profileErr.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ created: true, userId: created.user.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Signup failed." },
      { status: 500 }
    );
  }
}
