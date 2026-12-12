"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  Factory,
  Flame,
  Gauge,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AnimatedButton } from "@/components/ui/animated-gradient-button";
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardSummary } from "@/types/verdantiq";

export function DashboardClient({ initialSummary }: { initialSummary: DashboardSummary }) {
  const router = useRouter();
  const [summary, setSummary] = useState<DashboardSummary>(initialSummary);
  const [loading, setLoading] = useState(false);

  const refreshData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setSummary(json.summary);
      }
    } finally {
      setLoading(false);
    }
  };

  const resetDemo = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_demo" }),
      });
      if (res.ok) {
        const json = await res.json();
        setSummary(json.summary);
      }
    } finally {
      setLoading(false);
    }
  };

  const { company, kpis, monthlyTrend, majorSources, insights, complianceMappings } = summary;

  return (
    <AppShell
      companyName={company.name}
      reportingPeriod={company.reporting_period}
      headerRight={
        <div className="flex items-center gap-2">
          <Badge variant={summary.storageBackend === "supabase" ? "default" : "warning"}>
            {summary.storageBackend === "supabase" ? "Supabase Live" : "Local Sandbox Store"}
          </Badge>
          <Button variant="ghost" size="sm" onClick={refreshData} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetDemo}
            disabled={loading}
            title="Reset demo state to initial 10-month seed"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Seed
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Badge variant="warning">Illustrative Sample Data Included</Badge>
              <Badge variant="secondary">{company.reporting_period}</Badge>
              <Badge variant="default">
                {kpis.confirmed_documents_count} Confirmed Upload
                {kpis.confirmed_documents_count === 1 ? "" : "s"}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {company.name}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {company.industry} · {company.location} · Primary Export:{" "}
              <span className="text-foreground font-medium">
                {company.export_destination ?? "Domestic"}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <LiquidMetalButton
              label="View Reports"
              onClick={() => router.push("/reports")}
            />
            <AnimatedButton
              variant="gradient"
              label="Upload Document"
              iconLeft={<Upload className="h-4 w-4" />}
              onClick={() => router.push("/documents")}
            />
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card beamDelay={0}>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Total Carbon Emissions
              </CardTitle>
              <Flame className="h-4 w-4 text-leaf" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {kpis.total_tco2e.toLocaleString("en-US")}{" "}
                <span className="text-sm font-normal text-muted-foreground">tCO2e</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                S1: {kpis.scope1_tco2e.toLocaleString("en-US")} · S2:{" "}
                {kpis.scope2_tco2e.toLocaleString("en-US")} · S3:{" "}
                {kpis.scope3_tco2e.toLocaleString("en-US")}
              </p>
            </CardContent>
          </Card>

          <Card beamDelay={2}>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Scope 1 / 2 / 3 Breakdown
              </CardTitle>
              <Factory className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Scope 1 (Direct Fuel/Coal)</span>
                <span className="font-semibold text-foreground">
                  {kpis.scope1_tco2e.toLocaleString("en-US")} t
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Scope 2 (Grid Electricity)</span>
                <span className="font-semibold text-leaf">
                  {kpis.scope2_tco2e.toLocaleString("en-US")} t
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Scope 3 (Road Freight)</span>
                <span className="font-semibold text-warning">
                  {kpis.scope3_tco2e.toLocaleString("en-US")} t
                </span>
              </div>
            </CardContent>
          </Card>

          <Card beamDelay={4}>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Electricity & Production
              </CardTitle>
              <Zap className="h-4 w-4 text-leaf" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {kpis.energy_mwh.toLocaleString("en-US")}{" "}
                <span className="text-sm font-normal text-muted-foreground">MWh</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Production Volume:{" "}
                <span className="text-foreground font-medium">
                  {kpis.production_tonnes.toLocaleString("en-US")} tonnes
                </span>
              </p>
            </CardContent>
          </Card>

          <Card beamDelay={6}>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Emission Intensity
              </CardTitle>
              <Gauge className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {kpis.emission_intensity}{" "}
                <span className="text-sm font-normal text-muted-foreground">tCO2e/t</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Verified: {kpis.verified_records_count} · Sample Seed: {kpis.sample_records_count}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly Trend Chart */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Monthly Emission Trend (FY 2025–26)</CardTitle>
                <CardDescription>
                  Stacked Scope 1, Scope 2, and Scope 3 emissions in tCO2e (deterministic engine)
                </CardDescription>
              </div>
              <Badge variant="secondary">tCO2e / month</Badge>
            </CardHeader>
            <CardContent className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrend} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    stroke="var(--muted-foreground)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--muted-foreground)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      color: "var(--foreground)",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", color: "var(--muted-foreground)" }} />
                  <Bar dataKey="scope1" name="Scope 1" stackId="a" fill="var(--chart-1)" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="scope2" name="Scope 2" stackId="a" fill="var(--chart-2)" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="scope3" name="Scope 3" stackId="a" fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Major Emission Sources */}
          <Card>
            <CardHeader>
              <CardTitle>Major Emission Sources</CardTitle>
              <CardDescription>
                Ranked by cumulative tCO2e with factor verification status
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-[150px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={majorSources}
                    layout="vertical"
                    margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="scope"
                      stroke="var(--muted-foreground)"
                      fontSize={11}
                      width={54}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        color: "var(--foreground)",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="tco2e" name="tCO2e" radius={[0, 4, 4, 0]}>
                      {majorSources.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={
                            idx === 0
                              ? "var(--chart-1)"
                              : idx === 1
                              ? "var(--chart-2)"
                              : "var(--chart-3)"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2.5">
                {majorSources.map((src) => (
                  <div
                    key={`${src.name}-${src.scope}`}
                    className="rounded-[var(--radius)] border border-border bg-secondary/50 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-foreground truncate">{src.name}</span>
                      <span className="font-semibold text-leaf shrink-0">
                        {src.tco2e.toLocaleString("en-US")} t ({src.share}%)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                        {src.scope}
                      </Badge>
                      <Badge
                        variant={src.isIllustrativeFactor ? "warning" : "default"}
                        className="text-[10px] py-0 px-1.5"
                      >
                        {src.isIllustrativeFactor ? "Illustrative Factor" : "Verified Ref Factor"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row: AI Insights + Regulatory Readiness */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-primary/25 bg-gradient-to-br from-card to-secondary/60">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-leaf" />
                <CardTitle>AI-Generated Insights</CardTitle>
              </div>
              <Link
                href="/assistant"
                className="text-xs text-foreground hover:text-leaf inline-flex items-center gap-1"
              >
                Open Gemini Assistant
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs font-semibold text-leaf">{insights.headline}</p>
              <ul className="space-y-2 text-sm text-foreground">
                {insights.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <Bot className="h-4 w-4 text-leaf shrink-0 mt-0.5" />
                    <span className="text-xs leading-relaxed text-foreground/90">{b}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Framework Readiness Snapshot (Reporting Assistance)</CardTitle>
              <CardDescription>
                Curated applicability status — not an official certification assessment
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {complianceMappings.map((m) => (
                <div
                  key={m.id}
                  className="rounded-[var(--radius)] border border-border bg-secondary/50 p-3 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">{m.framework}</span>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          m.applicability_status === "applicable" ? "default" : "secondary"
                        }
                      >
                        {m.applicability_status.replace("_", " ")}
                      </Badge>
                      <Badge variant="warning">{m.readiness_status.replace("_", " ")}</Badge>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{m.notes}</p>
                  {m.missing_fields.length > 0 && (
                    <div className="flex items-start gap-1.5 text-[11px] text-warning pt-1">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>Missing: {m.missing_fields.slice(0, 2).join(" · ")}</span>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
