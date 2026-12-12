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
    <div className="min-h-screen bg-transparent text-[#F4F8F5] flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-[#254638] bg-[#0D251C]/88 backdrop-blur-md shrink-0">
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#254638]">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-lg bg-[#20C982]/15 border border-[#20C982]/40 flex items-center justify-center text-[#20C982]">
              <Leaf className="h-4 w-4" />
            </div>
            <div>
              <span className="font-semibold tracking-tight text-[#F4F8F5] block leading-none">
                Verdantiq
              </span>
              <span className="text-[10px] text-[#8DE0B5] tracking-wider uppercase">
                Env Intelligence
              </span>
            </div>
          </Link>
        </div>

        <div className="p-4 flex-1 overflow-y-auto space-y-6">
          {/* Active Company Card */}
          <div className="rounded-lg border border-[#254638] bg-[#102D22] p-3">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[10px] uppercase tracking-wider text-[#9AAFA4]">
                Active Entity
              </span>
              <Badge variant="warning" className="text-[10px] px-1.5 py-0">
                Sample Seed
              </Badge>
            </div>
            <p className="text-xs font-semibold text-[#F4F8F5] truncate">{companyName}</p>
            <p className="text-[11px] text-[#9AAFA4] mt-0.5">
              Karnataka · Exports → Germany · {reportingPeriod}
            </p>
          </div>

          {/* Core Demo Workflow Navigation */}
          <div>
            <p className="px-2.5 mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#9AAFA4]">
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
                      "flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-[#20C982]/15 text-[#8DE0B5] border border-[#20C982]/30"
                        : "text-[#9AAFA4] hover:text-[#F4F8F5] hover:bg-[#102D22]"
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-[#20C982]" : "text-[#9AAFA4]"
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
            <p className="px-2.5 mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#9AAFA4]">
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
                      "flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-[#20C982]/15 text-[#8DE0B5] border border-[#20C982]/30"
                        : "text-[#9AAFA4] hover:text-[#F4F8F5] hover:bg-[#102D22]"
                    )}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span className="text-[10px] rounded px-1.5 py-0.2 bg-[#071A14] text-[#9AAFA4] border border-[#254638]">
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
        <div className="p-3 border-t border-[#254638] bg-[#071A14]/60">
          <div className="flex items-start gap-2 text-[11px] text-[#9AAFA4] leading-snug">
            <ShieldAlert className="h-3.5 w-3.5 text-[#E9B44C] shrink-0 mt-0.5" />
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
        <header className="h-16 border-b border-[#254638] bg-[#0D251C]/90 backdrop-blur px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="lg:hidden flex items-center gap-2 text-[#20C982] font-semibold">
              <Leaf className="h-4 w-4" />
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
                      "lg:hidden px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap",
                      active
                        ? "bg-[#20C982]/20 text-[#8DE0B5]"
                        : "text-[#9AAFA4] hover:text-[#F4F8F5]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <span className="hidden lg:inline-flex items-center gap-2 text-xs text-[#9AAFA4]">
                <span className="h-2 w-2 rounded-full bg-[#20C982]" />
                Deterministic Engine + Gemini Multimodal Extraction
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {headerRight}
            <Link
              href="/login"
              className="text-xs text-[#9AAFA4] hover:text-[#F4F8F5] border border-[#254638] rounded-lg px-3 py-1.5 bg-[#102D22]"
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
