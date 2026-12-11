import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Verdantiq — Environmental Intelligence, Powered by AI",
  description:
    "AI-powered carbon accounting, environmental document intelligence, and regulatory reporting preparation (EU CBAM, SEBI BRSR, India CCTS) for Indian manufacturers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full bg-[#071A14] text-[#F4F8F5] font-sans selection:bg-[#20C982]/30 selection:text-[#F4F8F5]">
        {children}
      </body>
    </html>
  );
}
