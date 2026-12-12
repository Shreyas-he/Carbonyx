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

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-transparent text-[#F4F8F5] flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-[#254638] bg-[#0D251C]/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-[#20C982]/15 border border-[#20C982]/40 flex items-center justify-center text-[#20C982]">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight">Verdantiq</span>
              <span className="ml-2 text-xs text-[#8DE0B5] hidden sm:inline">
                Environmental Intelligence
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-[#9AAFA4] hover:text-[#F4F8F5] px-3 py-1.5 rounded-lg border border-[#254638] bg-[#102D22]"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-medium text-[#071A14] bg-[#20C982] hover:bg-[#1ab573] px-4 py-1.5 rounded-lg transition-colors"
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

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-[#F4F8F5]">
            Environmental intelligence for{" "}
            <span className="text-[#20C982]">Indian manufacturers & exporters</span>.
          </h1>

          <p className="text-lg text-[#9AAFA4] leading-relaxed">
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
              className="inline-flex items-center gap-2 rounded-lg border border-[#254638] bg-[#102D22] px-5 py-3 text-sm font-medium text-[#F4F8F5] hover:border-[#20C982]/50 transition-colors"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#20C982]" />
              Upload Sample Electricity Bill
            </Link>
          </div>

          <p className="text-xs text-[#9AAFA4] border-l-2 border-[#E9B44C] pl-3">
            <strong>Compliance Notice:</strong> Verdantiq is a reporting-assistance platform.
            It prepares structured activity records and draft reports, and does not provide
            official government certification or guarantee regulatory compliance.
          </p>
        </section>

        {/* Workflow Pipeline Strip */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <FileSpreadsheet className="h-5 w-5 text-[#20C982] mb-2" />
              <CardTitle className="text-sm">1. Gemini Extraction</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#9AAFA4]">
              Upload PDF or image bills. Gemini extracts supplier, period, and activity
              quantities into editable fields for human verification.
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <Calculator className="h-5 w-5 text-[#20C982] mb-2" />
              <CardTitle className="text-sm">2. Deterministic Math</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#9AAFA4]">
              Confirmed data flows to a pure TypeScript engine: Emissions = Activity Data ×
              Emission Factor. AI never performs the arithmetic.
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <Bot className="h-5 w-5 text-[#20C982] mb-2" />
              <CardTitle className="text-sm">3. Grounded Gap Analysis</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#9AAFA4]">
              Ask Gemini to analyze stored emissions and pinpoint reporting gaps across EU
              CBAM, SEBI BRSR, and India CCTS.
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <FileText className="h-5 w-5 text-[#20C982] mb-2" />
              <CardTitle className="text-sm">4. Draft PDF Report</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#9AAFA4]">
              Preview and download a structured PDF report combining calculated footprints,
              factor sources, executive summary, and disclaimers.
            </CardContent>
          </Card>
        </section>

        {/* Frameworks */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="bg-[#0D251C]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Globe2 className="h-5 w-5 text-[#20C982]" />
                <Badge variant="outline">Export Preparation</Badge>
              </div>
              <CardTitle className="pt-2">EU CBAM</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[#9AAFA4]">
              Track CN codes, production routes (EAF/BF-BOF), direct fuel & electricity, and
              flag missing precursor embedded emissions for EU buyers.
            </CardContent>
          </Card>

          <Card className="bg-[#0D251C]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <ShieldCheck className="h-5 w-5 text-[#20C982]" />
                <Badge variant="outline">Principle 6 Prep</Badge>
              </div>
              <CardTitle className="pt-2">SEBI BRSR</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[#9AAFA4]">
              Structure energy consumption, Scope 1 & 2 GHG emissions, intensity metrics, and
              highlight missing water and waste disclosures.
            </CardContent>
          </Card>

          <Card className="bg-[#0D251C]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Leaf className="h-5 w-5 text-[#20C982]" />
                <Badge variant="outline">Intensity Tracking</Badge>
              </div>
              <CardTitle className="pt-2">India CCTS</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[#9AAFA4]">
              Monitor gate-to-gate emission intensity (tCO2e per tonne of steel) alongside
              production volume for BEE compliance readiness.
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
