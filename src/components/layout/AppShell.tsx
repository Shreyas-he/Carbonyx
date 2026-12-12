"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bot,
  Building2,
  Calculator,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Globe2,
  LayoutDashboard,
  Leaf,
  Scale,
  Settings,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { BorderBeam } from "@/components/ui/border-beam";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const PRIMARY_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/documents", label: "Document Intelligence", icon: FileSpreadsheet },
  { href: "/calculator", label: "Carbon Calculator", icon: Calculator },
  { href: "/assistant", label: "Gemini AI Assistant", icon: Bot },
  { href: "/reports", label: "Reports & PDF", icon: FileText },
];

const SECONDARY_NAV: NavItem[] = [
  { href: "/company-profile", label: "Company Profile", icon: Building2, badge: "Proto" },
  { href: "/analytics", label: "Emission Analytics", icon: TrendingUp, badge: "Proto" },
  { href: "/cbam", label: "EU CBAM", icon: Globe2, badge: "Proto" },
  { href: "/brsr", label: "SEBI BRSR", icon: FileCheck2, badge: "Proto" },
  { href: "/ccts", label: "India CCTS", icon: Activity, badge: "Proto" },
  { href: "/regulatory", label: "Regulatory Intel", icon: Scale, badge: "Proto" },
  { href: "/settings", label: "Settings", icon: Settings, badge: "Proto" },
];

export function AppShell({
  children,
  companyName = "ABC Steel Manufacturing Pvt. Ltd.",
  reportingPeriod = "FY 2025-26",
  headerRight,
}: {
  children: React.ReactNode;
  companyName?: string;
  reportingPeriod?: string;
  headerRight?: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-transparent text-foreground flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:sticky lg:top-0 lg:h-screen border-r border-border bg-card/88 backdrop-blur-md shrink-0">
        <div className="h-16 px-5 flex items-center justify-between border-b border-border shrink-0">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-[var(--radius)] bg-primary/10 border border-primary/25 flex items-center justify-center text-leaf">
              <Leaf className="h-4 w-4" />
            </div>
            <div>
              <span className="font-semibold tracking-tight text-foreground block leading-none">
                Verdantiq
              </span>
              <span className="text-[10px] text-muted-foreground tracking-wider uppercase">
                Env Intelligence
              </span>
            </div>
          </Link>
        </div>

        <div className="p-4 flex-1 overflow-y-auto space-y-6">
          {/* Active Company Card */}
          <div className="relative overflow-hidden rounded-[var(--radius)] border border-border bg-secondary/70 p-3">
            <BorderBeam size={110} duration={9} delay={1.5} strength={0.75} />
            <div className="relative z-10 flex items-center justify-between gap-2 mb-1">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Active Entity
              </span>
              <Badge variant="warning" className="text-[10px] px-1.5 py-0">
                Sample Seed
              </Badge>
            </div>
            <p className="relative z-10 text-xs font-semibold text-foreground truncate">{companyName}</p>
            <p className="relative z-10 text-[11px] text-muted-foreground mt-0.5">
              Karnataka · Exports → Germany · {reportingPeriod}
            </p>
          </div>

          {/* Core Demo Workflow Navigation */}
          <div>
            <p className="px-2.5 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Core Platform
            </p>
            <nav className="space-y-1">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between gap-2.5 rounded-[var(--radius)] px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-primary-foreground" : "text-muted-foreground"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Secondary / Prototype Modules */}
          <div>
            <p className="px-2.5 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Frameworks & Workspace
            </p>
            <nav className="space-y-1">
              {SECONDARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-[var(--radius)] px-3 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                    )}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span className="text-[10px] rounded px-1.5 py-0.2 bg-background/80 text-muted-foreground border border-border">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Compliance Footer Notice */}
        <div className="p-3 border-t border-border bg-secondary/40 shrink-0">
          <div className="flex items-start gap-2 text-[11px] text-muted-foreground leading-snug">
            <ShieldAlert className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" />
            <span>
              Reporting-assistance tool only. Does not grant official CBAM, BRSR, or CCTS
              certification.
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 border-b border-border bg-card/85 backdrop-blur-md px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="lg:hidden flex items-center gap-2 text-foreground font-semibold">
              <Leaf className="h-4 w-4 text-leaf" />
              Verdantiq
            </Link>
            <div className="hidden sm:flex items-center gap-2 overflow-x-auto">
              {PRIMARY_NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "lg:hidden px-2.5 py-1 rounded-[var(--radius)] text-xs font-medium whitespace-nowrap",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <span className="hidden lg:inline-flex items-center gap-2 text-xs text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-leaf" />
                Deterministic Engine + Gemini Multimodal Extraction
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {headerRight}
            <ThemeToggle />
            <Link
              href="/login"
              className="text-xs text-foreground hover:bg-accent border border-border rounded-[var(--radius)] px-3 py-1.5 bg-card/80 transition-colors"
            >
              Auth / Demo
            </Link>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
