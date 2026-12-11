import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { ReportPayload } from "@/types/verdantiq";

function wrapText(text: string, maxChars: number): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxChars) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateReportPdfBytes(payload: ReportPayload): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await pdf.embedFont(StandardFonts.Helvetica);

  const forest = rgb(0.03, 0.16, 0.11);
  const emerald = rgb(0.13, 0.79, 0.51);
  const darkText = rgb(0.08, 0.12, 0.1);
  const mutedText = rgb(0.32, 0.4, 0.36);
  const warnBg = rgb(0.99, 0.95, 0.86);
  const warnText = rgb(0.7, 0.43, 0.05);
  const softBg = rgb(0.94, 0.98, 0.96);
  const borderCol = rgb(0.78, 0.87, 0.82);

  let page = pdf.addPage([595, 842]);
  let y = 800;

  const ensureSpace = (needed: number) => {
    if (y - needed < 56) {
      page = pdf.addPage([595, 842]);
      y = 790;
      drawFooter(page, fontReg);
    }
  };

  const drawFooter = (targetPage: PDFPage, f: PDFFont) => {
    targetPage.drawText(
      "VERDANTIQ DRAFT REPORT — Reporting-assistance output only. Does not constitute official regulatory certification.",
      { x: 42, y: 26, size: 7.5, font: f, color: mutedText }
    );
  };

  // Header Banner
  page.drawRectangle({ x: 0, y: 748, width: 595, height: 94, color: forest });
  page.drawText("VERDANTIQ", {
    x: 42,
    y: 804,
    size: 18,
    font: fontBold,
    color: emerald,
  });
  page.drawText("ENVIRONMENTAL INTELLIGENCE — DRAFT CARBON & ESG SUMMARY", {
    x: 42,
    y: 784,
    size: 10.5,
    font: fontBold,
    color: rgb(0.96, 0.97, 0.96),
  });
  page.drawText(
    `${payload.company.name}  |  ${payload.reporting_period}  |  Generated: ${new Date(payload.generated_at).toISOString().slice(0, 10)}`,
    {
      x: 42,
      y: 764,
      size: 8.5,
      font: fontReg,
      color: rgb(0.72, 0.85, 0.78),
    }
  );
  drawFooter(page, fontReg);

  y = 724;

  // Draft & Sample Data Banner
  page.drawRectangle({
    x: 42,
    y: y - 28,
    width: 511,
    height: 36,
    color: warnBg,
    borderColor: warnText,
    borderWidth: 1,
  });
  page.drawText("DRAFT REPORTING-ASSISTANCE DOCUMENT — NOT AN OFFICIAL CERTIFICATION", {
    x: 52,
    y: y - 8,
    size: 8.5,
    font: fontBold,
    color: warnText,
  });
  page.drawText(
    payload.includes_sample_data
      ? "Contains illustrative sample activity data alongside user-confirmed records. Labels identify factor status."
      : "Prepared from user-confirmed activity records. Independent third-party verification is still required for CBAM/CCTS.",
    { x: 52, y: y - 21, size: 7.8, font: fontReg, color: warnText }
  );

  y -= 50;

  // Company & Scope KPI Grid
  page.drawText("1. COMPANY PROFILE & EMISSIONS OVERVIEW", {
    x: 42,
    y,
    size: 11,
    font: fontBold,
    color: forest,
  });
  y -= 16;

  page.drawRectangle({
    x: 42,
    y: y - 86,
    width: 511,
    height: 86,
    color: softBg,
    borderColor: borderCol,
    borderWidth: 1,
  });

  const leftInfo = [
    `Company: ${payload.company.name}`,
    `Industry: ${payload.company.industry}`,
    `Location: ${payload.company.location}`,
    `Export Market: ${payload.company.export_destination ?? "Domestic"}`,
  ];
  const rightInfo = [
    `Reporting Period: ${payload.reporting_period}`,
    `Annual Production: ${payload.totals.total_production_tonnes.toLocaleString("en-US")} tonnes`,
    `Electricity Tracked: ${payload.totals.total_energy_mwh.toLocaleString("en-US")} MWh`,
    `Emission Intensity: ${payload.totals.emission_intensity_tco2e_per_tonne} tCO2e/tonne`,
  ];

  leftInfo.forEach((line, i) => {
    page.drawText(line, { x: 52, y: y - 18 - i * 17, size: 9, font: fontReg, color: darkText });
  });
  rightInfo.forEach((line, i) => {
    page.drawText(line, { x: 305, y: y - 18 - i * 17, size: 9, font: fontReg, color: darkText });
  });

  y -= 108;

  // 4 Scope KPI Cards
  const boxes = [
    { label: "TOTAL GHG", val: `${payload.totals.total_tco2e.toLocaleString("en-US")} tCO2e` },
    { label: "SCOPE 1 (DIRECT)", val: `${payload.totals.scope1_tco2e.toLocaleString("en-US")} tCO2e` },
    { label: "SCOPE 2 (GRID ELEC)", val: `${payload.totals.scope2_tco2e.toLocaleString("en-US")} tCO2e` },
    { label: "SCOPE 3 (FREIGHT)", val: `${payload.totals.scope3_tco2e.toLocaleString("en-US")} tCO2e` },
  ];
  boxes.forEach((b, i) => {
    const bx = 42 + i * 130;
    page.drawRectangle({
      x: bx,
      y: y - 46,
      width: 121,
      height: 46,
      color: rgb(1, 1, 1),
      borderColor: borderCol,
      borderWidth: 1,
    });
    page.drawText(b.label, { x: bx + 8, y: y - 16, size: 7.2, font: fontBold, color: mutedText });
    page.drawText(b.val, { x: bx + 8, y: y - 34, size: 10.5, font: fontBold, color: forest });
  });

  y -= 68;

  // Section 2: Executive Summary
  page.drawText(
    `2. EXECUTIVE SUMMARY (${payload.ai_mode === "gemini" ? "Gemini AI" : "Demo Mode Grounded"})`,
    { x: 42, y, size: 11, font: fontBold, color: forest }
  );
  y -= 16;
  for (const line of wrapText(payload.executive_summary, 94)) {
    ensureSpace(15);
    page.drawText(line, { x: 42, y, size: 9, font: fontReg, color: darkText });
    y -= 13;
  }

  y -= 12;

  // Section 3: Major Emission Sources
  ensureSpace(90);
  page.drawText("3. MAJOR EMISSION SOURCES & FACTOR STATUS", {
    x: 42,
    y,
    size: 11,
    font: fontBold,
    color: forest,
  });
  y -= 18;

  page.drawRectangle({ x: 42, y: y - 18, width: 511, height: 18, color: forest });
  page.drawText("Source", { x: 48, y: y - 13, size: 8, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Scope", { x: 270, y: y - 13, size: 8, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Emissions", { x: 335, y: y - 13, size: 8, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Share", { x: 415, y: y - 13, size: 8, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Factor Status", { x: 465, y: y - 13, size: 8, font: fontBold, color: rgb(1, 1, 1) });
  y -= 20;

  for (const src of payload.major_sources.slice(0, 8)) {
    ensureSpace(20);
    page.drawRectangle({
      x: 42,
      y: y - 18,
      width: 511,
      height: 18,
      color: rgb(1, 1, 1),
      borderColor: borderCol,
      borderWidth: 0.5,
    });
    page.drawText(src.source.slice(0, 42), { x: 48, y: y - 13, size: 8, font: fontReg, color: darkText });
    page.drawText(src.scope, { x: 270, y: y - 13, size: 8, font: fontReg, color: darkText });
    page.drawText(`${src.tco2e.toLocaleString("en-US")} tCO2e`, {
      x: 335,
      y: y - 13,
      size: 8,
      font: fontBold,
      color: darkText,
    });
    page.drawText(`${src.share_percent}%`, { x: 415, y: y - 13, size: 8, font: fontReg, color: darkText });
    page.drawText(src.is_factor_illustrative ? "Illustrative" : "Verified Ref", {
      x: 465,
      y: y - 13,
      size: 8,
      font: fontBold,
      color: src.is_factor_illustrative ? warnText : forest,
    });
    y -= 18;
  }

  y -= 16;

  // Section 4: Reporting Gaps
  ensureSpace(60);
  page.drawText("4. IDENTIFIED REPORTING GAPS", {
    x: 42,
    y,
    size: 11,
    font: fontBold,
    color: forest,
  });
  y -= 16;
  for (const gap of payload.reporting_gaps) {
    const lines = wrapText(`• ${gap}`, 92);
    for (const line of lines) {
      ensureSpace(15);
      page.drawText(line, { x: 46, y, size: 9, font: fontReg, color: darkText });
      y -= 13;
    }
    y -= 3;
  }

  y -= 10;

  // Section 5: Recommendations
  ensureSpace(60);
  page.drawText("5. RECOMMENDED ACTIONS", {
    x: 42,
    y,
    size: 11,
    font: fontBold,
    color: forest,
  });
  y -= 16;
  for (const rec of payload.recommendations) {
    const lines = wrapText(`• ${rec}`, 92);
    for (const line of lines) {
      ensureSpace(15);
      page.drawText(line, { x: 46, y, size: 9, font: fontReg, color: darkText });
      y -= 13;
    }
    y -= 3;
  }

  y -= 10;

  // Section 6: Methodology & Assumptions
  ensureSpace(70);
  page.drawText("6. CALCULATION ASSUMPTIONS, METHODOLOGY & DISCLAIMER", {
    x: 42,
    y,
    size: 11,
    font: fontBold,
    color: forest,
  });
  y -= 16;
  for (const note of payload.methodology_notes) {
    for (const line of wrapText(`• ${note}`, 92)) {
      ensureSpace(14);
      page.drawText(line, { x: 46, y, size: 8.5, font: fontReg, color: mutedText });
      y -= 12;
    }
  }
  y -= 4;
  for (const line of wrapText(payload.disclaimer, 92)) {
    ensureSpace(14);
    page.drawText(line, { x: 42, y, size: 8.5, font: fontBold, color: warnText });
    y -= 12;
  }

  return await pdf.save();
}
