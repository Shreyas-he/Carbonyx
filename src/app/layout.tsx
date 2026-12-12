import type { Metadata } from "next";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { VerdantiqBackground } from "@/components/layout/VerdantiqBackground";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carbonnyx — Environmental Intelligence, Powered by AI",
  description:
    "AI-powered carbon accounting, environmental document intelligence, and regulatory reporting preparation (EU CBAM, SEBI BRSR, India CCTS) for Indian manufacturers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full bg-background text-foreground font-sans selection:bg-primary/20 selection:text-foreground relative">
        <ThemeProvider>
          <VerdantiqBackground />
          <div className="relative z-10 min-h-full flex flex-col">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  );
}
