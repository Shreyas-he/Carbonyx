"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Loader2,
  Sparkles,
  Upload,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AnimatedButton } from "@/components/ui/animated-gradient-button";
import { Badge } from "@/components/ui/badge";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import type {
  DocumentActivityType,
  EmissionResult,
  ExtractedDocumentData,
  ExtractionMode,
} from "@/types/verdantiq";

interface ExtractApiResponse {
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  storageBucket: string;
  storagePath: string;
  mode: ExtractionMode;
  modelUsed: string;
  warning: string | null;
  extracted: ExtractedDocumentData;
}

const DOC_TYPES: Array<{ value: DocumentActivityType; label: string }> = [
  { value: "electricity", label: "Electricity Bill (Scope 2)" },
  { value: "diesel", label: "Diesel Invoice (Scope 1)" },
  { value: "petrol", label: "Petrol Invoice (Scope 1)" },
  { value: "coal", label: "Coal Consumption Record (Scope 1)" },
  { value: "transportation", label: "Freight / Transport Invoice (Scope 3)" },
  { value: "production", label: "Production Record" },
  { value: "other", label: "Other Document" },
];

export default function DocumentsPage() {
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractMeta, setExtractMeta] = useState<ExtractApiResponse | null>(null);
  const [formState, setFormState] = useState<ExtractedDocumentData | null>(null);
  const [savedResult, setSavedResult] = useState<EmissionResult | null>(null);

  const runExtraction = async (file: File) => {
    setError(null);
    setSavedResult(null);
    setExtracting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/documents/extract", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Document extraction failed.");
        setExtractMeta(null);
        setFormState(null);
        return;
      }

      setExtractMeta(data as ExtractApiResponse);
      setFormState(data.extracted as ExtractedDocumentData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error while extracting document."
      );
    } finally {
      setExtracting(false);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void runExtraction(file);
    }
  };

  const loadSamplePdf = async (samplePath: string, fileName: string) => {
    setError(null);
    setExtracting(true);
    try {
      const response = await fetch(samplePath);
      if (!response.ok) {
        throw new Error(`Could not load seeded sample ${fileName}`);
      }
      const blob = await response.blob();
      const file = new File([blob], fileName, { type: "application/pdf" });
      await runExtraction(file);
    } catch (err) {
      setExtracting(false);
      setError(err instanceof Error ? err.message : "Failed to load sample file.");
    }
  };

  const handleConfirmAndSave = async () => {
    if (!extractMeta || !formState) return;
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/documents/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file_name: extractMeta.fileName,
          mime_type: extractMeta.mimeType,
          file_size_bytes: extractMeta.fileSizeBytes,
          extraction_mode: extractMeta.mode,
          extracted_data: extractMeta.extracted,
          verified_data: formState,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save confirmed record.");
        return;
      }
      setSavedResult(json.emissionResult as EmissionResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to persist record.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="default">Multimodal AI Extraction</Badge>
              <Badge variant="secondary">Human-in-the-Loop Verification</Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Document Intelligence
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Upload utility bills, fuel invoices, coal logs, or freight bills (PDF/Image).
              Gemini extracts structured fields; you verify before deterministic carbon
              calculation runs.
            </p>
          </div>
        </div>

        {/* Upload Zone + Quick Sample Buttons */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>1. Upload Environmental Source Document</CardTitle>
              <CardDescription>
                Accepted formats: PDF, PNG, JPG, WEBP (stored in private company bucket)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="relative overflow-hidden flex flex-col items-center justify-center rounded-[var(--radius)] border-2 border-dashed border-border hover:border-ring/60 bg-background/60 p-8 text-center cursor-pointer transition-colors">
                <BorderBeam size={170} duration={7} strength={0.85} />
                {extracting ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-8 w-8 text-leaf animate-spin" />
                    <p className="text-sm font-medium text-foreground">
                      Processing document & running Gemini multimodal extraction...
                    </p>
                  </div>
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-leaf mb-2" />
                    <p className="text-sm font-medium text-foreground">
                      Click to choose a file or drop an electricity bill / fuel invoice
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Electricity bills, diesel/petrol invoices, coal logs, production &
                      transport records
                    </p>
                  </>
                )}
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*"
                  onChange={handleFileInput}
                  disabled={extracting}
                />
              </label>

              {error && (
                <div className="rounded-[var(--radius)] border border-destructive/50 bg-destructive/10 p-3.5 flex items-start gap-2.5 text-sm text-destructive">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-secondary/60 min-w-0">
            <CardHeader>
              <CardTitle className="text-sm">Seeded Demo Documents</CardTitle>
              <CardDescription>
                1-click illustrative PDFs pre-staged for fast hackathon demo execution
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full min-w-0 justify-start items-start text-left h-auto py-3 px-3.5 whitespace-normal overflow-hidden"
                disabled={extracting}
                onClick={() =>
                  void loadSamplePdf(
                    "/samples/sample-electricity-bill-feb2026.pdf",
                    "sample-electricity-bill-feb2026.pdf"
                  )
                }
              >
                <FileSpreadsheet className="h-4 w-4 text-leaf shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs font-semibold text-foreground leading-snug">
                    Load Sample Electricity Bill (Feb 2026)
                  </div>
                  <div className="text-[11px] text-muted-foreground leading-snug">
                    GESCOM HT-2A · 485,000 kWh · Illustrative PDF
                  </div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full min-w-0 justify-start items-start text-left h-auto py-3 px-3.5 whitespace-normal overflow-hidden"
                disabled={extracting}
                onClick={() =>
                  void loadSamplePdf(
                    "/samples/backup-diesel-invoice-feb2026.pdf",
                    "backup-diesel-invoice-feb2026.pdf"
                  )
                }
              >
                <FileText className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs font-semibold text-foreground leading-snug">
                    Load Backup Diesel Invoice (Feb 2026)
                  </div>
                  <div className="text-[11px] text-muted-foreground leading-snug">
                    IndianOil HSD · 14,500 litres · Backup PDF
                  </div>
                </div>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Extraction Review & Verification Form */}
        {extractMeta && formState && (
          <Card className="border-primary/40">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle>2. Verify & Edit Extracted Fields</CardTitle>
                  <CardDescription>
                    File: <span className="text-foreground">{extractMeta.fileName}</span> ·
                    Private bucket: {extractMeta.storageBucket}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={extractMeta.mode === "gemini" ? "default" : "warning"}
                  >
                    {extractMeta.mode === "gemini"
                      ? `Gemini AI (${extractMeta.modelUsed})`
                      : "Demo Mode Fallback (No Live Gemini Key)"}
                  </Badge>
                  <Badge variant="outline">Awaiting User Confirmation</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {extractMeta.warning && (
                <div className="rounded-[var(--radius)] border border-warning/50 bg-warning/10 p-3 text-xs text-warning flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{extractMeta.warning}</span>
                </div>
              )}

              {formState.missing_or_uncertain_fields.length > 0 && (
                <div className="rounded-[var(--radius)] border border-warning/40 bg-secondary/50 p-3">
                  <p className="text-xs font-semibold text-warning mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    Flagged Missing or Uncertain Fields (Please Review)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {formState.missing_or_uncertain_fields.map((field) => (
                      <Badge key={field} variant="warning">
                        {field}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="doc-type">Document Type</Label>
                  <select
                    id="doc-type"
                    value={formState.document_type}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        document_type: e.target.value as DocumentActivityType,
                      })
                    }
                    className="flex h-10 w-full rounded-[var(--radius)] border border-input bg-background/80 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    {DOC_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="supplier">Supplier Name</Label>
                  <Input
                    id="supplier"
                    value={formState.supplier_name}
                    onChange={(e) =>
                      setFormState({ ...formState, supplier_name: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="billing-date">Billing Date</Label>
                  <Input
                    id="billing-date"
                    value={formState.billing_date}
                    onChange={(e) =>
                      setFormState({ ...formState, billing_date: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reporting-period">Reporting Period</Label>
                  <Input
                    id="reporting-period"
                    value={formState.reporting_period}
                    onChange={(e) =>
                      setFormState({ ...formState, reporting_period: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="month-label">Month Label</Label>
                  <Input
                    id="month-label"
                    value={formState.month_label}
                    onChange={(e) =>
                      setFormState({ ...formState, month_label: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="meter-ref">Facility / Meter Reference</Label>
                  <Input
                    id="meter-ref"
                    value={formState.facility_or_meter_ref}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        facility_or_meter_ref: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="quantity">Consumption Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    step="any"
                    value={formState.consumption_quantity ?? ""}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        consumption_quantity:
                          e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="unit">Consumption Unit</Label>
                  <Input
                    id="unit"
                    value={formState.consumption_unit}
                    onChange={(e) =>
                      setFormState({ ...formState, consumption_unit: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="amount-inr">Invoice Amount (INR, optional)</Label>
                  <Input
                    id="amount-inr"
                    type="number"
                    value={formState.currency_amount_inr ?? ""}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        currency_amount_inr:
                          e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="activity-desc">Activity Description</Label>
                <Textarea
                  id="activity-desc"
                  rows={2}
                  value={formState.activity_description}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      activity_description: e.target.value,
                    })
                  }
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
                <p className="text-xs text-muted-foreground">
                  AI extraction is unverified until you confirm. Confirming persists the
                  record and triggers the deterministic TypeScript carbon engine.
                </p>
                <AnimatedButton
                  variant="gradient"
                  label={saving ? "Saving & Calculating..." : "Confirm and Save"}
                  loading={saving}
                  iconLeft={<CheckCircle2 className="h-4 w-4" />}
                  onClick={handleConfirmAndSave}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Deterministic Calculation Output Confirmation */}
        {savedResult && (
          <Card className="border-primary bg-card">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-leaf">
                  <CheckCircle2 className="h-5 w-5" />
                  <CardTitle>
                    Record Confirmed & Deterministic Calculation Completed
                  </CardTitle>
                </div>
                <Badge variant={savedResult.is_factor_illustrative ? "warning" : "default"}>
                  {savedResult.is_factor_illustrative
                    ? "Illustrative Factor Used"
                    : "Verified Reference Factor"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="rounded-[var(--radius)] bg-secondary/50 border border-border p-3">
                  <p className="text-[11px] text-muted-foreground uppercase">Calculated Result</p>
                  <p className="text-xl font-bold text-leaf mt-1">
                    {savedResult.emissions_tco2e.toFixed(2)} tCO2e
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ({savedResult.emissions_kg_co2e.toLocaleString("en-US")} kg CO2e)
                  </p>
                </div>

                <div className="rounded-[var(--radius)] bg-secondary/50 border border-border p-3">
                  <p className="text-[11px] text-muted-foreground uppercase">Activity Input</p>
                  <p className="text-base font-semibold text-foreground mt-1">
                    {savedResult.activity_quantity.toLocaleString("en-US")}{" "}
                    {savedResult.activity_unit}
                  </p>
                  <p className="text-xs text-muted-foreground">{savedResult.scope}</p>
                </div>

                <div className="rounded-[var(--radius)] bg-secondary/50 border border-border p-3 md:col-span-2">
                  <p className="text-[11px] text-muted-foreground uppercase">
                    Methodology & Factor Source
                  </p>
                  <p className="text-xs text-foreground mt-1 leading-relaxed">
                    {savedResult.methodology_description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href="/calculator">
                  <Button variant="default">
                    Inspect in Carbon Calculator
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button variant="outline">View Updated Dashboard</Button>
                </Link>
                <Link href="/assistant">
                  <Button variant="secondary">Analyze with Gemini AI</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
