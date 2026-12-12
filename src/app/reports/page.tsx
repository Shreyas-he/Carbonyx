"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Download,
  Eye,
  FileText,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AnimatedButton } from "@/components/ui/animated-gradient-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardSummary, ReportRecord } from "@/types/verdantiq";

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [selectedReport, setSelectedReport] = useState<ReportRecord | null>(null);
  const [previewMode, setPreviewMode] = useState<"structured" | "pdf">("structured");
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/reports", { cache: "no-store" });
        if (res.ok && !cancelled) {
          const json = await res.json();
          const list = (json.reports || []) as ReportRecord[];
          setReports(list);
          setSummary(json.summary || null);
          if (list.length > 0) {
            setSelectedReport((prev) => prev ?? list[0]);
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleGenerateReport = async () => {
    setError(null);
    setGenerating(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to generate draft report.");
        return;
      }
      const created = json.report as ReportRecord;
      setReports((prev) => [created, ...prev]);
      setSelectedReport(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error generating report.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="warning">Draft Reporting-Assistance Output</Badge>
              <Badge variant="secondary">PDF Preview & Download</Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Sustainability & Carbon Reports
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Compile stored deterministic emission totals, AI executive summary,
              reporting gaps, and calculation assumptions into a downloadable PDF draft.
            </p>
          </div>

          <AnimatedButton
            variant="gradient"
            label={generating ? "Generating PDF Draft..." : "Generate Report"}
            loading={generating}
            iconLeft={<Sparkles className="h-4 w-4" />}
            onClick={handleGenerateReport}
          />
        </div>

        {error && (
          <div className="rounded-[var(--radius)] border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Generated Reports List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Generated Draft Reports</CardTitle>
              <CardDescription>
                {summary
                  ? `Live footprint: ${summary.kpis.total_tco2e.toLocaleString("en-US")} tCO2e`
                  : "Select a report to preview or download"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {loading ? (
                <p className="text-xs text-muted-foreground">Loading reports...</p>
              ) : reports.length === 0 ? (
                <div className="rounded-[var(--radius)] border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  No reports generated yet. Click <strong>Generate Report</strong> above to
                  compile your first draft PDF from live data.
                </div>
              ) : (
                reports.map((rep) => {
                  const active = selectedReport?.id === rep.id;
                  return (
                    <button
                      key={rep.id}
                      type="button"
                      onClick={() => setSelectedReport(rep)}
                      className={`w-full text-left rounded-[var(--radius)] border p-3 transition-colors cursor-pointer ${
                        active
                          ? "border-primary bg-primary/10"
                          : "border-border bg-secondary/50 hover:border-ring/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground truncate">
                          {rep.reporting_period} Draft
                        </span>
                        <Badge variant="warning" className="text-[10px]">
                          Draft
                        </Badge>
                      </div>
                      <p className="text-sm font-bold text-leaf mt-1">
                        {Number(rep.total_emissions_tco2e).toLocaleString("en-US")} tCO2e
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {new Date(rep.created_at).toLocaleString()}
                      </p>
                    </button>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* In-App Preview & Download Pane */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-leaf" />
                    {selectedReport ? selectedReport.title : "Report Preview"}
                  </CardTitle>
                  <CardDescription>
                    Clearly labelled draft report with illustrative sample data disclosure
                  </CardDescription>
                </div>

                {selectedReport && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant={previewMode === "structured" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setPreviewMode("structured")}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Summary View
                    </Button>
                    <Button
                      variant={previewMode === "pdf" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setPreviewMode("pdf")}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Live PDF View
                    </Button>
                    <a
                      href={`/api/reports/${selectedReport.id}/pdf`}
                      download
                      className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-primary text-primary-foreground hover:opacity-90 px-3 py-1.5 text-xs font-semibold transition-opacity"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download PDF
                    </a>
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent>
              {!selectedReport ? (
                <div className="h-72 flex flex-col items-center justify-center text-center text-muted-foreground space-y-2 border border-dashed border-border rounded-[var(--radius)]">
                  <FileText className="h-10 w-10 text-leaf/70" />
                  <p className="text-sm font-medium text-foreground">
                    Generate a report to inspect the in-app PDF preview
                  </p>
                </div>
              ) : previewMode === "pdf" ? (
                <div className="rounded-[var(--radius)] overflow-hidden border border-border bg-background">
                  <iframe
                    title="Verdantiq Draft PDF Preview"
                    src={`/api/reports/${selectedReport.id}/pdf?inline=1`}
                    className="w-full h-[640px]"
                  />
                </div>
              ) : (
                <div className="space-y-5 rounded-[var(--radius)] border border-border bg-background/70 p-5">
                  <div className="rounded-[var(--radius)] border border-warning/50 bg-warning/10 p-3 flex items-start gap-2.5 text-xs text-warning">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">
                        DRAFT REPORT — REPORTING ASSISTANCE ONLY (NOT OFFICIAL CERTIFICATION)
                      </p>
                      <p className="text-foreground/80 mt-0.5">
                        {selectedReport.report_payload.includes_sample_data
                          ? "This draft combines illustrative sample activity records with user-confirmed uploads."
                          : "Prepared from user-confirmed records; independent third-party audit is required for formal CBAM/CCTS filings."}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-[var(--radius)] border border-border bg-card p-3">
                      <p className="text-[11px] text-muted-foreground">Total Emissions</p>
                      <p className="text-lg font-bold text-leaf">
                        {selectedReport.report_payload.totals.total_tco2e.toLocaleString("en-US")}{" "}
                        tCO2e
                      </p>
                    </div>
                    <div className="rounded-[var(--radius)] border border-border bg-card p-3">
                      <p className="text-[11px] text-muted-foreground">Scope 1</p>
                      <p className="text-lg font-bold text-foreground">
                        {selectedReport.report_payload.totals.scope1_tco2e.toLocaleString("en-US")}{" "}
                        t
                      </p>
                    </div>
                    <div className="rounded-[var(--radius)] border border-border bg-card p-3">
                      <p className="text-[11px] text-muted-foreground">Scope 2</p>
                      <p className="text-lg font-bold text-leaf">
                        {selectedReport.report_payload.totals.scope2_tco2e.toLocaleString("en-US")}{" "}
                        t
                      </p>
                    </div>
                    <div className="rounded-[var(--radius)] border border-border bg-card p-3">
                      <p className="text-[11px] text-muted-foreground">Intensity</p>
                      <p className="text-lg font-bold text-warning">
                        {selectedReport.report_payload.totals.emission_intensity_tco2e_per_tonne}{" "}
                        t/t
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Executive Summary
                      </h4>
                      <Badge
                        variant={
                          selectedReport.report_payload.ai_mode === "gemini"
                            ? "default"
                            : "warning"
                        }
                      >
                        {selectedReport.report_payload.ai_mode === "gemini"
                          ? "Gemini AI Summary"
                          : "Demo Mode Grounded Summary"}
                      </Badge>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">
                      {selectedReport.report_payload.executive_summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-[var(--radius)] border border-border bg-card p-3.5">
                      <h5 className="text-xs font-semibold uppercase tracking-wider text-warning mb-2">
                        Reporting Gaps
                      </h5>
                      <ul className="space-y-1.5 text-xs text-foreground">
                        {selectedReport.report_payload.reporting_gaps.map((g) => (
                          <li key={g}>• {g}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-[var(--radius)] border border-border bg-card p-3.5">
                      <h5 className="text-xs font-semibold uppercase tracking-wider text-leaf mb-2">
                        Recommendations
                      </h5>
                      <ul className="space-y-1.5 text-xs text-foreground">
                        {selectedReport.report_payload.recommendations.map((r) => (
                          <li key={r}>• {r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-[var(--radius)] border border-border bg-secondary/50 p-3.5">
                    <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Calculation Methodology & Assumptions
                    </h5>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      {selectedReport.report_payload.methodology_notes.map((n) => (
                        <li key={n}>• {n}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
