import PDFDocument from "pdfkit";
import type { Order, OrderItem, User } from "@prisma/client";
import { formatDecimal } from "@/server/serialize";
import { COMPANY_LETTERHEAD } from "@/lib/site";

export type OrderForInvoice = Order & {
  items: OrderItem[];
  user?: Pick<User, "id" | "name" | "email"> | null;
};

const INK = "#131720";
const MUTED = "#657186";
const RULE = "#dbe0e6";
const ACCENT = "#4051b5";

function lineLabel(item: OrderItem): string {
  const size = item.sizeSnapshot?.trim();
  if (size) return `${item.productName} (${size})`;
  return item.productName;
}

function money(v: Parameters<typeof formatDecimal>[0]): string {
  return `$${formatDecimal(v)}`;
}

const FOOTER_HEIGHT = 70;
const BAND_HEIGHT = 86;

function drawLetterhead(doc: PDFKit.PDFDocument): void {
  const left = doc.page.margins.left;
  const right = doc.page.width - doc.page.margins.right;
  const width = right - left;

  // Ink band across the top of the page.
  doc.rect(0, 0, doc.page.width, BAND_HEIGHT).fill(INK);
  doc.fillColor("#ffffff").font("Times-Roman").fontSize(24).text("Lumina", left, 26, { lineBreak: false });
  doc
    .font("Helvetica-Bold")
    .fontSize(7)
    .fillColor("#aab2c0")
    .text("TRADE", left, 56, { characterSpacing: 2.4, lineBreak: false });
  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor("#d5d9df")
    .text(
      [COMPANY_LETTERHEAD.name, ...COMPANY_LETTERHEAD.addressLines, COMPANY_LETTERHEAD.phone, COMPANY_LETTERHEAD.email].join(
        "\n"
      ),
      left + 160,
      18,
      { align: "right", width: width - 160, lineGap: 0.5 }
    );

  doc.y = BAND_HEIGHT + 26;
  doc.fillColor(INK).font("Times-Roman").fontSize(22).text("Invoice", left, doc.y, { width });
  doc
    .moveTo(left, doc.y + 4)
    .lineTo(left + 40, doc.y + 4)
    .lineWidth(2)
    .strokeColor(ACCENT)
    .stroke();
  doc.y += 18;
  doc.font("Helvetica").fontSize(10).fillColor(INK);
}

function drawFooter(doc: PDFKit.PDFDocument): void {
  const left = doc.page.margins.left;
  const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const y = doc.page.height - FOOTER_HEIGHT;
  // Writing below the bottom margin would otherwise trigger an automatic page break.
  const savedBottom = doc.page.margins.bottom;
  doc.page.margins.bottom = 0;

  doc.moveTo(left, y).lineTo(left + width, y).lineWidth(0.8).strokeColor(RULE).stroke();
  doc
    .font("Helvetica")
    .fontSize(7)
    .fillColor(MUTED)
    .text(
      `${COMPANY_LETTERHEAD.name} | Reg. No. ${COMPANY_LETTERHEAD.registrationNumber} | Tax ID ${COMPANY_LETTERHEAD.taxId}`,
      left,
      y + 8,
      { align: "center", width }
    );
  doc.text(`Bank details: ${COMPANY_LETTERHEAD.bankDetails}`, left, doc.y, { align: "center", width });
  doc.text("Payment: offline — please quote the order number when paying.", left, doc.y, {
    align: "center",
    width,
  });
  doc.fillColor(INK);
  doc.page.margins.bottom = savedBottom;
}

export function buildInvoicePdf(order: OrderForInvoice): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4", bufferPages: true });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const left = doc.page.margins.left;
    const right = doc.page.width - doc.page.margins.right;

    drawLetterhead(doc);

    // Two-column details block
    const metaTop = doc.y;
    const customerLabel = order.user
      ? `${order.user.name} (${order.user.email})`
      : `${order.customerName} (${order.customerEmail})`;
    const leftMeta: [string, string][] = [
      ["Bill to", order.customerBusinessName],
      ["Contact", customerLabel],
      ["Phone", order.customerPhone],
      ["City", order.customerCity],
    ];
    const rightMeta: [string, string][] = [
      ["Order number", order.orderNumber],
      ["Date", order.createdAt.toISOString().slice(0, 10)],
      ["Status", order.status],
      ["Payment", order.paymentStatus],
    ];
    if (order.customerReference) rightMeta.splice(1, 0, ["Your reference", order.customerReference]);

    let ly = metaTop;
    for (const [k, v] of leftMeta) {
      doc.font("Helvetica-Bold").fontSize(7).fillColor(MUTED).text(k.toUpperCase(), left, ly, { characterSpacing: 0.8 });
      doc.font("Helvetica").fontSize(9.5).fillColor(INK).text(v || "—", left, ly + 10, { width: 250 });
      ly = doc.y + 7;
    }
    let ry = metaTop;
    const rx = 330;
    for (const [k, v] of rightMeta) {
      doc.font("Helvetica-Bold").fontSize(7).fillColor(MUTED).text(k.toUpperCase(), rx, ry, { characterSpacing: 0.8 });
      doc.font("Helvetica").fontSize(9.5).fillColor(INK).text(v || "—", rx, ry + 10, { width: right - rx });
      ry = doc.y + 7;
    }

    let y = Math.max(ly, ry) + 16;
    const colDesc = left + 8;
    const colQty = 320;
    const colPrice = 380;
    const colTotal = 465;

    function tableHeader() {
      doc.rect(left, y, right - left, 22).fill("#f4f5f7");
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(MUTED);
      doc.text("PRODUCT / SIZE", colDesc, y + 7.5, { characterSpacing: 0.8, lineBreak: false });
      doc.text("QTY", colQty, y + 7.5, { characterSpacing: 0.8, lineBreak: false });
      doc.text("PRICE", colPrice, y + 7.5, { characterSpacing: 0.8, lineBreak: false });
      doc.text("TOTAL", colTotal, y + 7.5, { characterSpacing: 0.8, lineBreak: false });
      y += 30;
      doc.font("Helvetica").fontSize(9).fillColor(INK);
    }

    tableHeader();
    const contentBottom = doc.page.height - FOOTER_HEIGHT - 30;

    for (const item of order.items) {
      const label = lineLabel(item);
      const h = Math.max(18, doc.heightOfString(label, { width: 250 }) + 6);
      if (y + h > contentBottom) {
        doc.addPage();
        drawLetterhead(doc);
        y = doc.y;
        tableHeader();
      }
      doc.text(label, colDesc, y, { width: 250 });
      doc.text(String(item.quantity), colQty, y, { lineBreak: false });
      doc.text(money(item.price), colPrice, y, { lineBreak: false });
      doc.text(money(item.total), colTotal, y, { lineBreak: false });
      y += h;
      doc
        .moveTo(left, y - 4)
        .lineTo(right, y - 4)
        .lineWidth(0.5)
        .strokeColor(RULE)
        .stroke();
    }

    if (y + 50 > contentBottom) {
      doc.addPage();
      drawLetterhead(doc);
      y = doc.y;
    }
    y += 10;
    doc.rect(colPrice - 10, y, right - colPrice + 10, 30).fill(INK);
    doc.font("Helvetica-Bold").fontSize(8).fillColor("#aab2c0").text("TOTAL", colPrice, y + 11, {
      characterSpacing: 1,
      lineBreak: false,
    });
    doc.font("Helvetica-Bold").fontSize(11).fillColor("#ffffff").text(money(order.totalAmount), colTotal, y + 10, {
      lineBreak: false,
    });
    doc.fillColor(INK);

    // Footers are drawn on every buffered page before the document is finalised.
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      drawFooter(doc);
    }
    doc.end();
  });
}
