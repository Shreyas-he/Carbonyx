"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Calculator, CheckCircle2, FileText, ShieldCheck, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AnimatedButton } from "@/components/ui/animated-gradient-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import type {
  DocumentActivityType,
  EmissionFactor,
  EmissionResult,
} from "@/types/verdantiq";

export default function CalculatorPage() {
  const router = useRouter();
  const [factors, setFactors] = useState<EmissionFactor[]>([]);
  const [results, setResults] = useState<EmissionResult[]>([]);
  const [loading, setLoading] = useState(true);

  const [activityType, setActivityType] = useState<DocumentActivityType>("electricity");
  const [quantity, setQuantity] = useState("485000");
  const [unit, setUnit] = useState("kWh");
  const [previewOut, setPreviewOut] = useState<{
    emissionsTco2e: number;
    emissionsKgCo2e: number;
    methodologyDescription: string;
    status: string;
  } | null>(null);
  const [calculating, setCalculating] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/emissions", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          setFactors(json.emissionFactors || []);
          setResults(json.emissionResults || []);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const runPreviewCalculation = async (e: React.FormEvent) => {
    e.preventDefault();
    setCalculating(true);
    try {
      const res = await fetch("/api/emissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activity_type: activityType,
          quantity: Number(quantity) || 0,
          unit,
          reporting_period: "FY 2025-26",
          month_label: "Feb 2026",
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setPreviewOut(json);
      }
    } finally {
      setCalculating(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="default">Pure Deterministic TypeScript Engine</Badge>
              <Badge variant="secondary">Zero AI Math</Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Carbon Calculator & Emission Ledger
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Formula: <code className="text-leaf font-semibold">Emissions = Activity Data × Emission Factor</code>.
              Illustrative placeholder factors are visually distinguished from verified
              India CEA / IPCC reference factors.
            </p>
          </div>

          <AnimatedButton
            variant="gradient"
            label="Generate Report"
            iconLeft={<FileText className="h-4 w-4" />}
            onClick={() => router.push("/reports")}
          />
        </div>

        {/* Deterministic Sandbox Calculator + Factor Reference Library */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-leaf" />
                Deterministic Formula Check
              </CardTitle>
              <CardDescription>
                Test the exact TypeScript engine against any activity input
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={runPreviewCalculation} className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="calc-type">Activity Type</Label>
                  <select
                    id="calc-type"
                    value={activityType}
                    onChange={(e) => {
                      const val = e.target.value as DocumentActivityType;
                      setActivityType(val);
                      if (val === "electricity") setUnit("kWh");
                      else if (val === "diesel" || val === "petrol") setUnit("litres");
                      else if (val === "coal") setUnit("tonnes");
                      else if (val === "transportation") setUnit("tonne-km");
                    }}
                    className="flex h-10 w-full rounded-[var(--radius)] border border-input bg-background/80 px-3 py-2 text-sm text-foreground"
                  >
                    <option value="electricity">Electricity (Scope 2)</option>
                    <option value="diesel">Diesel (Scope 1)</option>
                    <option value="petrol">Petrol (Scope 1)</option>
                    <option value="coal">Thermal Coal (Scope 1)</option>
                    <option value="transportation">Road Freight (Scope 3)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="calc-qty">Quantity</Label>
                    <Input
                      id="calc-qty"
                      type="number"
                      step="any"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="calc-unit">Unit</Label>
                    <Input
                      id="calc-unit"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={calculating}>
                  {calculating ? "Calculating..." : "Run Deterministic Calculation"}
                </Button>
              </form>

              {previewOut && (
                <div className="mt-4 rounded-[var(--radius)] border border-primary/40 bg-secondary/60 p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Result</span>
                    <span className="text-base font-bold text-leaf">
                      {previewOut.emissionsTco2e.toFixed(3)} tCO2e
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {previewOut.methodologyDescription}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Emission Factors Registry</CardTitle>
              <CardDescription>
                Verified national grid/fuel factors vs illustrative default placeholders
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-3 font-medium">Source / Fuel</th>
                    <th className="py-2 pr-3 font-medium">Scope</th>
                    <th className="py-2 pr-3 font-medium">Factor</th>
                    <th className="py-2 pr-3 font-medium">Reference Source</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {factors.map((f) => (
                    <tr key={f.id}>
                      <td className="py-2.5 pr-3 font-medium text-foreground">
                        {f.fuel_or_source}
                      </td>
                      <td className="py-2.5 pr-3">
                        <Badge variant="outline">{f.scope}</Badge>
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-leaf font-semibold">
                        {f.factor_value} {f.factor_unit}
                      </td>
                      <td className="py-2.5 pr-3 text-muted-foreground">{f.source_name}</td>
                      <td className="py-2.5">
                        {f.is_illustrative ? (
                          <Badge variant="warning">
                            <Sparkles className="h-3 w-3" />
                            Illustrative
                          </Badge>
                        ) : (
                          <Badge variant="default">
                            <ShieldCheck className="h-3 w-3" />
                            Verified Ref
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        {/* Persisted Emission Results Ledger */}
        <Card>
          <CardHeader>
            <CardTitle>Calculated Emission Results Ledger</CardTitle>
            <CardDescription>
              User-confirmed uploads appear first alongside seeded illustrative FY 2025–26
              records
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {loading ? (
              <p className="text-sm text-muted-foreground py-4">Loading calculation ledger...</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-3 font-medium">Period</th>
                    <th className="py-2 pr-3 font-medium">Activity & Scope</th>
                    <th className="py-2 pr-3 font-medium">Quantity</th>
                    <th className="py-2 pr-3 font-medium">Factor & Source</th>
                    <th className="py-2 pr-3 font-medium">Calculated Emissions</th>
                    <th className="py-2 font-medium">Record Origin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {results.slice(0, 20).map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-3 text-foreground whitespace-nowrap">
                        {r.month_label || r.reporting_period}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-foreground">{r.fuel_or_source}</div>
                        <div className="text-[11px] text-muted-foreground">{r.scope}</div>
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-foreground whitespace-nowrap">
                        {r.activity_quantity.toLocaleString("en-US")} {r.activity_unit}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="font-mono text-leaf font-semibold">
                          {r.emission_factor_value} {r.emission_factor_unit}
                        </div>
                        <div className="text-[11px] text-muted-foreground max-w-[240px] truncate">
                          {r.emission_factor_source}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        <div className="font-bold text-leaf">
                          {r.emissions_tco2e.toFixed(2)} tCO2e
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {r.emissions_kg_co2e.toLocaleString("en-US")} kg
                        </div>
                      </td>
                      <td className="py-2.5 whitespace-nowrap">
                        <div className="flex flex-col gap-1 items-start">
                          {r.is_sample_data ? (
                            <Badge variant="warning">Sample Seed</Badge>
                          ) : (
                            <Badge variant="default">
                              <CheckCircle2 className="h-3 w-3" />
                              User Confirmed
                            </Badge>
                          )}
                          {r.is_factor_illustrative && (
                            <span className="text-[10px] text-warning">
                              Illustrative Factor
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
