import { NextResponse } from "next/server";
import { AssistantQuerySchema } from "@/lib/schemas/verdantiq";
import { getCompanySnapshot, saveAiInteraction } from "@/lib/data/store";
import {
  analyze_company_emissions,
  answer_regulatory_question,
  detect_reporting_gaps,
  generate_sustainability_recommendations,
} from "@/lib/gemini/client";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = AssistantQuerySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid assistant request", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const snapshot = await getCompanySnapshot();
    const qLower = parsed.data.question.toLowerCase();

    const inferredIntent =
      parsed.data.intent !== "auto"
        ? parsed.data.intent
        : qLower.includes("cbam") || qLower.includes("brsr") || qLower.includes("ccts")
        ? qLower.includes("gap") || qLower.includes("analyze")
          ? "analysis"
          : "regulatory"
        : qLower.includes("reduce") || qLower.includes("recommend")
        ? "recommendations"
        : "analysis";

    if (inferredIntent === "regulatory") {
      const res = await answer_regulatory_question({
        snapshot,
        question: parsed.data.question,
      });
      await saveAiInteraction({
        company_id: snapshot.company.id,
        interaction_type: "regulatory_qa",
        prompt: parsed.data.question,
        response_json: res.data as unknown as Record<string, unknown>,
        model_used: res.modelUsed,
        mode: res.mode,
      });
      return NextResponse.json({
        type: "regulatory",
        mode: res.mode,
        modelUsed: res.modelUsed,
        payload: res.data,
      });
    }

    if (inferredIntent === "recommendations") {
      const res = await generate_sustainability_recommendations(snapshot);
      await saveAiInteraction({
        company_id: snapshot.company.id,
        interaction_type: "recommendations",
        prompt: parsed.data.question,
        response_json: res.data as unknown as Record<string, unknown>,
        model_used: res.modelUsed,
        mode: res.mode,
      });
      return NextResponse.json({
        type: "recommendations",
        mode: res.mode,
        modelUsed: res.modelUsed,
        payload: res.data,
      });
    }

    if (inferredIntent === "gaps") {
      const res = await detect_reporting_gaps(snapshot);
      await saveAiInteraction({
        company_id: snapshot.company.id,
        interaction_type: "gap_detection",
        prompt: parsed.data.question,
        response_json: { gaps: res.gaps },
        model_used: res.modelUsed,
        mode: res.mode,
      });
      return NextResponse.json({
        type: "gaps",
        mode: res.mode,
        modelUsed: res.modelUsed,
        payload: { gaps: res.gaps },
      });
    }

    const res = await analyze_company_emissions({
      snapshot,
      question: parsed.data.question,
    });

    await saveAiInteraction({
      company_id: snapshot.company.id,
      interaction_type: "emission_analysis",
      prompt: parsed.data.question,
      response_json: res.analysis as unknown as Record<string, unknown>,
      model_used: res.modelUsed,
      mode: res.mode,
    });

    return NextResponse.json({
      type: "analysis",
      mode: res.mode,
      modelUsed: res.modelUsed,
      payload: res.analysis,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Assistant request failed" },
      { status: 500 }
    );
  }
}
