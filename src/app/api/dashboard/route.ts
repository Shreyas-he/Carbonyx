import { NextResponse } from "next/server";
import {
  computeDashboardSummary,
  getCompanySnapshot,
  resetLocalDemoDb,
} from "@/lib/data/store";

export async function GET() {
  try {
    const snapshot = await getCompanySnapshot();
    const summary = computeDashboardSummary(snapshot);
    return NextResponse.json({
      summary,
      facilities: snapshot.facilities,
      products: snapshot.products,
      emissionFactors: snapshot.emission_factors,
      recentDocuments: snapshot.uploaded_documents.slice(0, 10),
      recentResults: snapshot.emission_results.slice(0, 20),
      regulations: snapshot.regulations,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load dashboard" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    if (body?.action === "reset_demo") {
      resetLocalDemoDb();
      const snapshot = await getCompanySnapshot();
      return NextResponse.json({ reset: true, summary: computeDashboardSummary(snapshot) });
    }
    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Dashboard action failed" },
      { status: 500 }
    );
  }
}
