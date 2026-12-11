import { NextResponse } from "next/server";
import { getCompanySnapshot } from "@/lib/data/store";
import { generateReportPdfBytes } from "@/lib/pdf/report-generator";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const url = new URL(req.url);
    const inline = url.searchParams.get("inline") === "1";

    const snapshot = await getCompanySnapshot();
    const report = snapshot.reports.find((r) => r.id === id);

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const pdfBytes = await generateReportPdfBytes(report.report_payload);
    const filename = `Verdantiq-Draft-Report-${report.reporting_period.replace(/\s+/g, "-")}.pdf`;

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to render PDF" },
      { status: 500 }
    );
  }
}
