"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Leaf, Lock, Mail } from "lucide-react";
import { createBrowserSupabaseClient, isSupabasePublicConfigured } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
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
        const { error } = await client.auth.signUp({ email, password });
        if (error) setStatus(error.message);
        else setStatus("Check your email for confirmation link.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[#F4F8F5] flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <Link href="/" className="flex items-center gap-2 text-[#20C982] font-bold">
              <Leaf className="h-5 w-5" />
              Verdantiq
            </Link>
            <Badge variant={supabaseReady ? "default" : "warning"}>
              {supabaseReady ? "Supabase Auth Active" : "Demo Sandbox Auth"}
            </Badge>
          </div>
          <CardTitle>{mode === "signin" ? "Sign in to Workspace" : "Register Organization"}</CardTitle>
          <CardDescription>
            Company-scoped Row Level Security protects uploaded bills and emission ledgers.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleAuth} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="email">Work Email</Label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#9AAFA4] absolute left-3 top-3" />
                <Input
                  id="email"
                  type="email"
                  className="pl-9"
                  placeholder="sustainability@abcsteel.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#9AAFA4] absolute left-3 top-3" />
                <Input
                  id="password"
                  type="password"
                  className="pl-9"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {status && (
              <p className="text-xs text-[#E9B44C] rounded-lg border border-[#E9B44C]/40 bg-[#E9B44C]/10 p-2.5">
                {status}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading
                ? "Authenticating..."
                : mode === "signin"
                ? "Sign In with Supabase"
                : "Create Account"}
            </Button>
          </form>

          <div className="flex items-center justify-between text-xs text-[#9AAFA4]">
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="hover:text-[#20C982] cursor-pointer"
            >
              {mode === "signin" ? "Need an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>

          <div className="pt-3 border-t border-[#254638]">
            <Link href="/dashboard">
              <Button variant="outline" className="w-full">
                Continue to ABC Steel Demo Workspace
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
