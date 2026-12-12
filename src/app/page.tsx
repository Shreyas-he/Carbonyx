"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Calculator,
  FileSpreadsheet,
  FileText,
  Globe2,
  Leaf,
  ShieldCheck,
} from "lucide-react";
import { AnimatedButton } from "@/components/ui/animated-gradient-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-border bg-card/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-[var(--radius)] bg-primary/10 border border-primary/25 flex items-center justify-center text-leaf">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight">Verdantiq</span>
              <span className="ml-2 text-xs text-muted-foreground hidden sm:inline">
                Environmental Intelligence
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/login"
              className="text-sm text-foreground hover:bg-accent px-3 py-1.5 rounded-[var(--radius)] border border-border bg-card/80 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-medium text-primary-foreground bg-primary hover:opacity-90 px-4 py-1.5 rounded-[var(--radius)] transition-opacity"
            >
              Open Workspace
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-16 lg:py-20 space-y-16">
        <section className="max-w-3xl space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">AI-Powered Carbon Accounting</Badge>
            <Badge variant="secondary">EU CBAM · SEBI BRSR · India CCTS</Badge>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-foreground">
            Environmental intelligence for{" "}
            <span className="text-leaf">Indian manufacturers & exporters</span>.
          </h1>

          <p className="text-lg text-muted-foreground leading-relaxed">
            Automate utility bill and fuel invoice extraction with Gemini multimodal AI,
            calculate GHG footprints in a deterministic TypeScript engine, detect regulatory
            reporting gaps, and export audit-ready draft PDF disclosures.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <AnimatedButton
              variant="gradient"
              size="lg"
              label="Launch Live Demo Workspace"
              iconRight={<ArrowRight className="h-5 w-5" />}
              onClick={() => router.push("/dashboard")}
            />
            <Link
              href="/documents"
              className="inline-flex items-center gap-2 rounded-[var(--radius)] border border-border bg-card/90 px-5 py-3 text-sm font-medium text-foreground hover:border-ring/50 hover:bg-accent transition-colors"
            >
              <FileSpreadsheet className="h-4 w-4 text-leaf" />
              Upload Sample Electricity Bill
            </Link>
          </div>

          <p className="text-xs text-muted-foreground border-l-2 border-warning pl-3">
            <strong>Compliance Notice:</strong> Verdantiq is a reporting-assistance platform.
            It prepares structured activity records and draft reports, and does not provide
            official government certification or guarantee regulatory compliance.
          </p>
        </section>

        {/* Workflow Pipeline Strip */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card beamDelay={0}>
            <CardHeader className="pb-2">
              <FileSpreadsheet className="h-5 w-5 text-leaf mb-2" />
              <CardTitle className="text-sm">1. Gemini Extraction</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Upload PDF or image bills. Gemini extracts supplier, period, and activity
              quantities into editable fields for human verification.
            </CardContent>
          </Card>

          <Card beamDelay={2}>
            <CardHeader className="pb-2">
              <Calculator className="h-5 w-5 text-leaf mb-2" />
              <CardTitle className="text-sm">2. Deterministic Math</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Confirmed data flows to a pure TypeScript engine: Emissions = Activity Data ×
              Emission Factor. AI never performs the arithmetic.
            </CardContent>
          </Card>

          <Card beamDelay={4}>
            <CardHeader className="pb-2">
              <Bot className="h-5 w-5 text-leaf mb-2" />
              <CardTitle className="text-sm">3. Grounded Gap Analysis</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Ask Gemini to analyze stored emissions and pinpoint reporting gaps across EU
              CBAM, SEBI BRSR, and India CCTS.
            </CardContent>
          </Card>

          <Card beamDelay={6}>
            <CardHeader className="pb-2">
              <FileText className="h-5 w-5 text-leaf mb-2" />
              <CardTitle className="text-sm">4. Draft PDF Report</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Preview and download a structured PDF report combining calculated footprints,
              factor sources, executive summary, and disclaimers.
            </CardContent>
          </Card>
        </section>

        {/* Frameworks */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="bg-secondary/60" beamDelay={1}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <Globe2 className="h-5 w-5 text-leaf" />
                <Badge variant="outline">Export Preparation</Badge>
              </div>
              <CardTitle className="pt-2">EU CBAM</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Track CN codes, production routes (EAF/BF-BOF), direct fuel & electricity, and
              flag missing precursor embedded emissions for EU buyers.
            </CardContent>
          </Card>

          <Card className="bg-secondary/60" beamDelay={3.5}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <ShieldCheck className="h-5 w-5 text-leaf" />
                <Badge variant="outline">Principle 6 Prep</Badge>
              </div>
              <CardTitle className="pt-2">SEBI BRSR</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Structure energy consumption, Scope 1 & 2 GHG emissions, intensity metrics, and
              highlight missing water and waste disclosures.
            </CardContent>
          </Card>

          <Card className="bg-secondary/60" beamDelay={6}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <Leaf className="h-5 w-5 text-leaf" />
                <Badge variant="outline">Intensity Tracking</Badge>
              </div>
              <CardTitle className="pt-2">India CCTS</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Monitor gate-to-gate emission intensity (tCO2e per tonne of steel) alongside
              production volume for BEE compliance readiness.
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
