import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function PrototypePage({
  title,
  framework,
  description,
  highlights,
  disclaimer,
}: {
  title: string;
  framework?: string;
  description: string;
  highlights: string[];
  disclaimer?: string;
}) {
  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="warning">Prototype Module</Badge>
              {framework && <Badge variant="default">{framework}</Badge>}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{description}</p>
          </div>

          <Link href="/dashboard">
            <Button variant="outline">
              Return to Core Demo Dashboard
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <Card className="border-warning/40 bg-warning/5">
          <CardContent className="p-4 flex items-start gap-3 text-sm text-warning">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Prototype Preview — Reporting-Assistance Shell</p>
              <p className="text-xs text-foreground/80 mt-0.5">
                {disclaimer ??
                  "This secondary route is a prototype foundation outside the 5-minute core demo workflow. For live extraction, deterministic calculation, AI gap analysis, and PDF export, use the 5 core workspace modules."}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Planned Scope & Curated Capabilities</CardTitle>
            <CardDescription>
              Backed by Verdantiq&apos;s Supabase PostgreSQL schema and deterministic emission ledger.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ul className="space-y-2 text-sm text-foreground">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-[var(--radius)] border border-border bg-secondary/50 p-3"
                >
                  <span className="h-2 w-2 rounded-full bg-leaf mt-1.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link href="/documents">
                <Button variant="default">Try Document Intelligence</Button>
              </Link>
              <Link href="/assistant">
                <Button variant="secondary">Ask Gemini AI Assistant</Button>
              </Link>
              <Link href="/reports">
                <Button variant="outline">Generate Draft PDF Report</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
