import fs from "node:fs";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

async function generateElectricityBill() {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await pdf.embedFont(StandardFonts.Helvetica);

  const darkGreen = rgb(0.04, 0.22, 0.15);
  const accent = rgb(0.12, 0.55, 0.36);
  const slate = rgb(0.25, 0.3, 0.28);
  const warn = rgb(0.75, 0.45, 0.08);

  // Header Banner
  page.drawRectangle({ x: 40, y: 740, width: 515, height: 64, color: darkGreen });
  page.drawText("GULBARGA ELECTRICITY SUPPLY COMPANY LTD. (GESCOM)", {
    x: 56,
    y: 778,
    size: 13,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText("HIGH TENSION INDUSTRIAL POWER TAX INVOICE — HT-2A TARIFF", {
    x: 56,
    y: 756,
    size: 9.5,
    font: fontReg,
    color: rgb(0.75, 0.93, 0.84),
  });

  // Illustrative demo stamp
  page.drawRectangle({
    x: 40,
    y: 706,
    width: 515,
    height: 24,
    color: rgb(0.99, 0.95, 0.86),
    borderColor: warn,
    borderWidth: 1,
  });
  page.drawText(
    "ILLUSTRATIVE SAMPLE DOCUMENT FOR VERDANTIQ DEMO — NOT AN OFFICIAL UTILITY BILL",
    {
      x: 56,
      y: 714,
      size: 8.5,
      font: fontBold,
      color: warn,
    }
  );

  const drawRow = (label, value, yPos, boldValue = false) => {
    page.drawText(label, { x: 52, y: yPos, size: 10, font: fontReg, color: slate });
    page.drawText(value, {
      x: 240,
      y: yPos,
      size: 10,
      font: boldValue ? fontBold : fontReg,
      color: rgb(0.08, 0.1, 0.09),
    });
  };

  page.drawText("CONSUMER & METER DETAILS", {
    x: 52,
    y: 672,
    size: 11,
    font: fontBold,
    color: accent,
  });
  drawRow("Consumer Name:", "Bhadravati Steel Manufacturing Ltd.", 648, true);
  drawRow("Facility / Installation:", "Ballari Electric Arc & Rolling Plant, Plot 14, KIADB", 630);
  drawRow("Account / RR Number:", "BLR-HT2A-88412", 612);
  drawRow("Bill / Invoice Number:", "GESCOM/BLR/2026-02/009481", 594);
  drawRow("Billing Date:", "2026-03-05", 576, true);
  drawRow("Billing / Reporting Period:", "Feb 2026 (01-Feb-2026 to 28-Feb-2026) | FY 2025-26", 558, true);

  // Consumption Box
  page.drawRectangle({
    x: 40,
    y: 410,
    width: 515,
    height: 120,
    color: rgb(0.94, 0.98, 0.96),
    borderColor: accent,
    borderWidth: 1.2,
  });
  page.drawText("ENERGY CONSUMPTION SUMMARY", {
    x: 52,
    y: 506,
    size: 11,
    font: fontBold,
    color: darkGreen,
  });
  drawRow("Previous Meter Reading (kWh):", "14,120,400 kWh", 482);
  drawRow("Current Meter Reading (kWh):", "14,605,400 kWh", 464);
  drawRow("Total Active Energy Consumed:", "485,000 kWh", 444, true);
  drawRow("Recorded Maximum Demand:", "1,420 kVA (Power Factor: 0.98)", 424);

  // Charges
  page.drawText("BILLING BREAKDOWN (INR)", {
    x: 52,
    y: 374,
    size: 11,
    font: fontBold,
    color: accent,
  });
  drawRow("Demand Charges (1,420 kVA @ INR 290):", "INR 411,800.00", 350);
  drawRow("Energy Charges (485,000 kWh @ INR 7.40):", "INR 3,589,000.00", 332);
  drawRow("Electricity Duty & FAC Adjustments:", "INR 218,450.00", 314);
  drawRow("Total Invoice Amount Payable:", "INR 4,219,250.00", 292, true);

  page.drawText(
    "Note: Grid emission factor is NOT printed on utility bill. Calculate via Verdantiq CEA Grid Factor.",
    {
      x: 52,
      y: 240,
      size: 9,
      font: fontReg,
      color: slate,
    }
  );

  const bytes = await pdf.save();
  const outDir = path.join(process.cwd(), "public", "samples");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "sample-electricity-bill-feb2026.pdf"), bytes);
}

async function generateBackupDieselInvoice() {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await pdf.embedFont(StandardFonts.Helvetica);

  const darkGreen = rgb(0.04, 0.22, 0.15);
  const slate = rgb(0.25, 0.3, 0.28);
  const warn = rgb(0.75, 0.45, 0.08);

  page.drawRectangle({ x: 40, y: 740, width: 515, height: 64, color: darkGreen });
  page.drawText("INDIANOIL CORPORATION LTD. — INDUSTRIAL BULK HSD SUPPLY", {
    x: 56,
    y: 778,
    size: 13,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText("TAX INVOICE FOR HIGH SPEED DIESEL (HSD) — STATIONARY & PLANT USE", {
    x: 56,
    y: 756,
    size: 9.5,
    font: fontReg,
    color: rgb(0.75, 0.93, 0.84),
  });

  page.drawRectangle({
    x: 40,
    y: 706,
    width: 515,
    height: 24,
    color: rgb(0.99, 0.95, 0.86),
    borderColor: warn,
    borderWidth: 1,
  });
  page.drawText(
    "ILLUSTRATIVE BACKUP DEMO DOCUMENT FOR VERDANTIQ — NOT AN OFFICIAL INVOICE",
    {
      x: 56,
      y: 714,
      size: 8.5,
      font: fontBold,
      color: warn,
    }
  );

  const drawRow = (label, value, yPos, boldValue = false) => {
    page.drawText(label, { x: 52, y: yPos, size: 10, font: fontReg, color: slate });
    page.drawText(value, {
      x: 240,
      y: yPos,
      size: 10,
      font: boldValue ? fontBold : fontReg,
      color: rgb(0.08, 0.1, 0.09),
    });
  };

  drawRow("Buyer:", "Bhadravati Steel Manufacturing Ltd.", 652, true);
  drawRow("Delivery Plant:", "Ballari Electric Arc & Rolling Plant, Karnataka", 634);
  drawRow("Supplier:", "IndianOil Corporation Ltd. (Hubballi Terminal)", 616, true);
  drawRow("Invoice Date:", "2026-02-24", 598, true);
  drawRow("Reporting Period:", "Feb 2026 | FY 2025-26", 580, true);
  drawRow("Product Description:", "High Speed Diesel (HSD BS-VI) — Backup DG & Loaders", 548);
  drawRow("Delivered Quantity:", "14,500 litres", 528, true);
  drawRow("Total Invoice Value:", "INR 1,290,500.00", 508, true);

  const bytes = await pdf.save();
  const outDir = path.join(process.cwd(), "public", "samples");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "backup-diesel-invoice-feb2026.pdf"), bytes);
}

await generateElectricityBill();
await generateBackupDieselInvoice();
console.log("Generated sample PDFs in public/samples/");
