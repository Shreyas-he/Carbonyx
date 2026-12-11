import { NextResponse } from "next/server";
import { ConfirmDocumentSchema } from "@/lib/schemas/verdantiq";
import { confirmDocumentAndCalculate } from "@/lib/data/store";

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    const parsed = ConfirmDocumentSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed for confirmed document payload.",
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const result = await confirmDocumentAndCalculate(parsed.data);

    return NextResponse.json({
      saved: true,
      backend: result.backend,
      document: result.document,
      activity: result.activity,
      emissionResult: result.emissionResult,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save confirmed record" },
      { status: 500 }
    );
  }
}
