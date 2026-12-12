"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Send,
  ShieldAlert,
  Sparkles,
  User,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AnimatedButton } from "@/components/ui/animated-gradient-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const SCRIPTED_DEMO_QUESTION =
  "Analyze this company's emissions and identify its three biggest reporting gaps.";

const QUICK_PROMPTS = [
  SCRIPTED_DEMO_QUESTION,
  "Which activity contributes most to Bhadravati Steel's emissions?",
  "Why did emissions increase across recent months?",
  "What is missing for EU CBAM reporting for German exports?",
  "How can the company reduce emissions effectively?",
];

interface AnalysisPayload {
  main_findings: string[];
  emission_breakdown: Array<{
    category: string;
    scope: string;
    tco2e: number;
    share_percent: number;
    note: string;
  }>;
  identified_gaps: Array<{
    gap_title: string;
    framework: string;
    severity: "high" | "medium" | "low";
    explanation: string;
  }>;
  recommended_actions: Array<{
    action: string;
    impact: string;
    timeframe: string;
  }>;
  narrative_summary: string;
  data_grounding_note: string;
}

interface RegulatoryPayload {
  framework: string;
  answer: string;
  applicable_requirements: string[];
  missing_company_data: string[];
  caveats: string;
}

interface RecommendationsPayload {
  prioritized_actions: Array<{
    title: string;
    target_scope: string;
    rationale: string;
    estimated_feasibility: string;
  }>;
  summary: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  mode?: "gemini" | "demo_fallback";
  modelUsed?: string;
  responseType?: "analysis" | "regulatory" | "recommendations" | "gaps";
  payload?:
    | AnalysisPayload
    | RegulatoryPayload
    | RecommendationsPayload
    | { gaps: AnalysisPayload["identified_gaps"] };
}

export default function AssistantPage() {
  const [question, setQuestion] = useState(SCRIPTED_DEMO_QUESTION);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const submitQuestion = async (promptText?: string) => {
    const query = (promptText ?? question).trim();
    if (!query || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!promptText) {
      setQuestion("");
    }
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query, intent: "auto" }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Assistant request failed.");
        return;
      }

      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        text:
          data.payload?.narrative_summary ||
          data.payload?.answer ||
          data.payload?.summary ||
          "Structured analysis ready.",
        mode: data.mode,
        modelUsed: data.modelUsed,
        responseType: data.type,
        payload: data.payload,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reach Gemini AI Assistant."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="default">Grounded in Stored Data</Badge>
              <Badge variant="secondary">Zero Invented Figures</Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Gemini Environmental Intelligence Assistant
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Queries Bhadravati Steel Manufacturing Ltd.&apos;s stored activity records,
              deterministic emissions, and curated EU CBAM / SEBI BRSR / India CCTS rules.
            </p>
          </div>
        </div>

        {/* Prompt Suggestions */}
        <Card className="bg-secondary/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-leaf" />
              Demo & Diagnostic Prompts
            </CardTitle>
            <CardDescription>
              Click any prompt below to query live calculated company data
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((p, idx) => (
              <button
                key={p}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuestion(p);
                  void submitQuestion(p);
                }}
                className={`text-left text-xs rounded-[var(--radius)] border px-3 py-2 transition-colors cursor-pointer ${
                  idx === 0
                    ? "border-primary/40 bg-primary/10 text-foreground hover:bg-primary/15 font-semibold"
                    : "border-border bg-card text-foreground hover:bg-accent"
                }`}
              >
                {idx === 0 ? `★ Demo Script: ${p}` : p}
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Chat Stream */}
        <Card className="min-h-[380px] flex flex-col">
          <CardContent className="p-5 flex-1 space-y-5">
            {messages.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center space-y-2 text-muted-foreground">
                <Bot className="h-10 w-10 text-leaf/80" />
                <p className="text-sm font-medium text-foreground">
                  Ready to analyze Bhadravati Steel Manufacturing Ltd.
                </p>
                <p className="text-xs max-w-md">
                  Click the starred demo prompt above or type your own question below to
                  inspect deterministic emission breakdowns, reporting gaps, and actions.
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="space-y-3">
                  {m.role === "user" ? (
                    <div className="flex items-start justify-end gap-3">
                      <div className="rounded-[var(--radius)] bg-primary text-primary-foreground px-4 py-2.5 text-sm max-w-2xl shadow-sm">
                        {m.text}
                      </div>
                      <div className="h-8 w-8 rounded-[var(--radius)] bg-secondary border border-border flex items-center justify-center shrink-0">
                        <User className="h-4 w-4 text-foreground" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded-[var(--radius)] bg-primary/10 border border-primary/25 flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="h-4 w-4 text-leaf" />
                      </div>
                      <div className="flex-1 space-y-4 rounded-[var(--radius)] border border-border bg-secondary/45 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-leaf">
                            Carbonnyx Environmental Intelligence
                          </span>
                          <Badge variant={m.mode === "gemini" ? "default" : "warning"}>
                            {m.mode === "gemini"
                              ? `Gemini AI (${m.modelUsed})`
                              : "Demo Mode Grounded Fallback"}
                          </Badge>
                        </div>

                        <p className="text-sm text-foreground leading-relaxed">{m.text}</p>

                        {/* Structured Analysis View */}
                        {m.responseType === "analysis" && m.payload && "main_findings" in m.payload && (
                          <div className="space-y-4 pt-1">
                            <div>
                              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                                Main Findings
                              </h4>
                              <ul className="space-y-1.5 text-xs text-foreground">
                                {m.payload.main_findings.map((f) => (
                                  <li key={f} className="flex items-start gap-2">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-leaf shrink-0 mt-0.5" />
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                                Emission Breakdown (Stored Calculations)
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                {m.payload.emission_breakdown.map((item) => (
                                  <div
                                    key={`${item.category}-${item.scope}`}
                                    className="rounded-[var(--radius)] border border-border bg-card p-3 text-xs"
                                  >
                                    <div className="flex justify-between font-semibold">
                                      <span className="text-foreground">{item.category}</span>
                                      <span className="text-leaf">
                                        {item.tco2e.toLocaleString("en-US")} tCO2e ({item.share_percent}%)
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-muted-foreground mt-1">
                                      {item.scope} · {item.note}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div>
                              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                                Identified Reporting Gaps
                              </h4>
                              <div className="space-y-2">
                                {m.payload.identified_gaps.map((g) => (
                                  <div
                                    key={g.gap_title}
                                    className="rounded-[var(--radius)] border border-warning/35 bg-card p-3 text-xs"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-semibold text-foreground">
                                        {g.gap_title}
                                      </span>
                                      <div className="flex items-center gap-1.5">
                                        <Badge variant="outline">{g.framework}</Badge>
                                        <Badge
                                          variant={
                                            g.severity === "high" ? "error" : "warning"
                                          }
                                        >
                                          {g.severity}
                                        </Badge>
                                      </div>
                                    </div>
                                    <p className="text-muted-foreground mt-1">{g.explanation}</p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div>
                              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                                Recommended Actions
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                                {m.payload.recommended_actions.map((a) => (
                                  <div
                                    key={a.action}
                                    className="rounded-[var(--radius)] border border-border bg-card p-3 text-xs space-y-1"
                                  >
                                    <p className="font-semibold text-foreground">{a.action}</p>
                                    <p className="text-muted-foreground">{a.impact}</p>
                                    <Badge variant="secondary">{a.timeframe}</Badge>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="flex items-start gap-2 text-[11px] text-muted-foreground border-t border-border pt-2">
                              <ShieldAlert className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" />
                              <span>{m.payload.data_grounding_note}</span>
                            </div>
                          </div>
                        )}

                        {/* Regulatory QA View */}
                        {m.responseType === "regulatory" &&
                          m.payload &&
                          "applicable_requirements" in m.payload && (
                            <div className="space-y-3 text-xs pt-1">
                              <Badge variant="default">{m.payload.framework}</Badge>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="rounded-[var(--radius)] border border-border bg-card p-3">
                                  <p className="font-semibold text-leaf mb-1.5">
                                    Applicable Data Requirements
                                  </p>
                                  <ul className="space-y-1 text-foreground">
                                    {m.payload.applicable_requirements.map((req) => (
                                      <li key={req}>• {req}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="rounded-[var(--radius)] border border-warning/35 bg-card p-3">
                                  <p className="font-semibold text-warning mb-1.5">
                                    Missing Company Data
                                  </p>
                                  <ul className="space-y-1 text-foreground">
                                    {m.payload.missing_company_data.map((miss) => (
                                      <li key={miss}>• {miss}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                              <p className="text-[11px] text-muted-foreground">
                                {m.payload.caveats}
                              </p>
                            </div>
                          )}

                        {/* Recommendations View */}
                        {m.responseType === "recommendations" &&
                          m.payload &&
                          "prioritized_actions" in m.payload && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
                              {m.payload.prioritized_actions.map((act) => (
                                <div
                                  key={act.title}
                                  className="rounded-[var(--radius)] border border-border bg-card p-3 text-xs space-y-1.5"
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <Badge variant="outline">{act.target_scope}</Badge>
                                    <Badge variant="default">{act.estimated_feasibility}</Badge>
                                  </div>
                                  <p className="font-semibold text-foreground">{act.title}</p>
                                  <p className="text-muted-foreground">{act.rationale}</p>
                                </div>
                              ))}
                            </div>
                          )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </CardContent>

          {/* Input Bar */}
          <div className="border-t border-border p-4 bg-secondary/50 rounded-b-[var(--radius)] space-y-2">
            {error && (
              <div className="text-xs text-destructive flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5" />
                {error}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitQuestion();
              }}
              className="flex items-center gap-3"
            >
              <Input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about Bhadravati Steel's emissions, reporting gaps, CBAM, BRSR, or reduction actions..."
                disabled={loading}
              />
              <AnimatedButton
                type="submit"
                variant="gradient"
                label={loading ? "Analyzing..." : "Send"}
                loading={loading}
                iconRight={<Send className="h-4 w-4" />}
              />
            </form>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
