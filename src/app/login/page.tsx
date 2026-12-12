"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, User } from "lucide-react";
import { createBrowserSupabaseClient, isSupabasePublicConfigured } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { BrandLogo } from "@/components/layout/BrandLogo";

export default function LoginPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const supabaseReady = isSupabasePublicConfigured();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (!supabaseReady) {
      setStatus(
        "Supabase Auth environment variables are not configured yet. Use Demo Workspace below or set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
      return;
    }

    setLoading(true);
    try {
      const client = createBrowserSupabaseClient();
      if (!client) return;

      if (mode === "signin") {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) setStatus(error.message);
        else router.push("/dashboard");
      } else {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, fullName }),
        });
        const data = await res.json();
        if (!res.ok) {
          setStatus(data.error || "Sign up failed.");
          return;
        }

        const { error: signInErr } = await client.auth.signInWithPassword({
          email,
          password,
        });
        if (signInErr) setStatus(signInErr.message);
        else router.push("/dashboard");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-foreground flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between gap-2 mb-2">
            <Link href="/" className="flex items-center gap-2 text-foreground">
              <BrandLogo size="md" />
            </Link>
            <div className="flex items-center gap-2">
              <Badge variant={supabaseReady ? "default" : "warning"}>
                {supabaseReady ? "Supabase Auth Active" : "Demo Sandbox Auth"}
              </Badge>
              <ThemeToggle />
            </div>
          </div>
          <CardTitle>
            {mode === "signin" ? "Sign in to Workspace" : "Create Workspace Account"}
          </CardTitle>
          <CardDescription>
            Company-scoped Row Level Security protects uploaded bills and emission ledgers.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleAuth} className="space-y-3">
            {mode === "signup" && (
              <div className="space-y-1">
                <Label htmlFor="full-name">Full Name</Label>
                <div className="relative">
                  <User className="h-4 w-4 text-muted-foreground absolute left-3 top-3" />
                  <Input
                    id="full-name"
                    type="text"
                    className="pl-9"
                    placeholder="Ananya Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <Label htmlFor="email">Work Email</Label>
              <div className="relative">
                <Mail className="h-4 w-4 text-muted-foreground absolute left-3 top-3" />
                <Input
                  id="email"
                  type="email"
                  className="pl-9"
                  placeholder="sustainability@bhadravatisteel.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="h-4 w-4 text-muted-foreground absolute left-3 top-3" />
                <Input
                  id="password"
                  type="password"
                  className="pl-9"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
            </div>

            {status && (
              <p className="text-xs text-warning rounded-[var(--radius)] border border-warning/40 bg-warning/10 p-2.5">
                {status}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading
                ? mode === "signin"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "signin"
                ? "Sign In with Supabase"
                : "Create Account & Sign In"}
            </Button>
          </form>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <button
              type="button"
              onClick={() => {
                setStatus(null);
                setMode(mode === "signin" ? "signup" : "signin");
              }}
              className="hover:text-foreground cursor-pointer"
            >
              {mode === "signin"
                ? "Need an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </div>

          <div className="pt-3 border-t border-border flex justify-center">
            <LiquidMetalButton
              label="Continue to Demo Workspace"
              icon={<ArrowRight className="h-4 w-4 text-leaf" />}
              width={256}
              onClick={() => router.push("/dashboard")}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
