import { loadEnvConfig } from "@next/env";
import { PrismaClient, UserRole, UserStatus, VariantUnit } from "@prisma/client";
import bcrypt from "bcryptjs";
import * as fs from "fs";
import { createRequire } from "module";
import * as path from "path";
import { fileURLToPath } from "url";

// Match Next.js so seed uses the same DATABASE_URL / ADMIN_* as `next dev` (.env.local overrides .env).
loadEnvConfig(process.cwd());

const require = createRequire(import.meta.url);
const XLSX = require("xlsx") as {
  readFile: (p: string) => import("xlsx").WorkBook;
  utils: { sheet_to_json: <T>(sheet: unknown, opts?: { defval?: string }) => T[] };
};

const prisma = new PrismaClient();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** Starting stock for every seeded / imported variant row */
const IMPORT_STOCK = 50;

function parseBool(v: unknown): boolean {
  if (typeof v === "boolean") return v;
  const s = String(v ?? "").trim().toLowerCase();
  return s === "true" || s === "yes" || s === "y" || s === "1";
}

function parseUnit(v: unknown): VariantUnit {
  const s = String(v ?? "").trim().toLowerCase();
  if (s === "meter" || s === "m" || s === "mtr") return VariantUnit.METER;
  return VariantUnit.PIECE;
}

function normKey(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/_/g, "");
}

function titleCaseCategory(s: string): string {
  return s
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function resolveProductsXlsxPath(): string | null {
  for (const name of ["Products.xlsx", "products.xlsx"]) {
    const p = path.join(__dirname, name);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

/** Box blinds–style sheet: product name | size (2nd col) | unit cost | unit of sale */
function seedFromBlindsPriceList(rows: Record<string, unknown>[]) {
  const headerMap: Record<string, string> = {};
  if (rows[0]) {
    for (const key of Object.keys(rows[0])) {
      headerMap[normKey(key)] = key;
    }
  }

  const kProd = headerMap["productname"] ?? headerMap["product"];
  const kPrice =
    headerMap["unitcost"] ?? headerMap["unitprice"] ?? headerMap["price"] ?? headerMap["listprice"];
  const kSize = headerMap["empty"] ?? headerMap["size"] ?? headerMap["dimensions"];
  const kUnit = headerMap["unitofsale"] ?? headerMap["unit"] ?? headerMap["uom"];

  if (!kProd || !kPrice || !kSize) {
    return false;
  }

  type Group = {
    category: string;
    product: string;
    lines: { size: string; price: number; stock: number; unit: VariantUnit }[];
  };

  let sheetCategory = "Blinds";
  const groups = new Map<string, Group>();

  for (const row of rows) {
    const rawPrice = row[kPrice];
    const price =
      typeof rawPrice === "number" ? rawPrice : Number(String(rawPrice).replace(/[^0-9.-]/g, ""));
    const pn = String(row[kProd] ?? "").trim();
    const sizeRaw = String(row[kSize] ?? "").trim();
    const unit = kUnit ? parseUnit(row[kUnit]) : VariantUnit.PIECE;

    if (!Number.isFinite(price) || price <= 0) {
      if (pn && !sizeRaw) {
        sheetCategory = titleCaseCategory(pn);
      }
      continue;
    }

    if (!pn || !sizeRaw) continue;

    const key = `${sheetCategory}|||${pn}`;
    let g = groups.get(key);
    if (!g) {
      g = { category: sheetCategory, product: pn, lines: [] };
      groups.set(key, g);
    }
    g.lines.push({ size: sizeRaw, price, stock: IMPORT_STOCK, unit });
  }

  return groups;
}

async function seedFromProductsXlsx(filePath: string) {
  if (!fs.existsSync(filePath)) {
    console.log("No prisma/Products.xlsx or products.xlsx — skip product import.");
    return;
  }

  const wb = XLSX.readFile(filePath);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  if (rows.length === 0) {
    console.log("Excel empty — skip.");
    return;
  }

  const headerMap: Record<string, string> = {};
  for (const key of Object.keys(rows[0])) {
    headerMap[normKey(key)] = key;
  }

  function col(...names: string[]): string | undefined {
    for (const n of names) {
      const k = headerMap[normKey(n)];
      if (k) return k;
    }
    return undefined;
  }

  const kCat = col("category", "categoryname");
  const kProd = col("productname", "product", "name");
  const kHasVar = col("hasvariants", "variants", "has_variants");
  const kSize = col("size", "sizes", "dimension");
  const kPrice = col("price", "unitprice", "unitcost");
  const kStock = col("stock", "qty", "quantity");
  const kUnit = col("unit", "uom", "unitofsale");

  type Group = {
    category: string;
    product: string;
    hasVariants: boolean;
    lines: { size: string; price: number; stock: number; unit: VariantUnit }[];
  };

  let groups: Map<string, Group> | false = false;

  if (kCat && kProd && kPrice) {
    groups = new Map();
    for (const row of rows) {
      const category = String(row[kCat] ?? "").trim();
      const product = String(row[kProd] ?? "").trim();
      if (!category || !product) continue;

      const price = Number(row[kPrice]);
      if (Number.isNaN(price)) continue;
      const stock = kStock ? Number(row[kStock]) : IMPORT_STOCK;
      const stockFinal = Number.isFinite(stock) && stock >= 0 ? stock : IMPORT_STOCK;

      const sizeRaw = kSize ? String(row[kSize] ?? "").trim() : "";
      const size = sizeRaw || "Standard";
      const unit = kUnit ? parseUnit(row[kUnit]) : VariantUnit.PIECE;
      const hasFlag = kHasVar ? parseBool(row[kHasVar]) : false;

      const key = `${category}|||${product}`;
      let g = groups.get(key);
      if (!g) {
        g = { category, product, hasVariants: hasFlag, lines: [] };
        groups.set(key, g);
      }
      g.lines.push({ size, price, stock: stockFinal, unit });
      if (hasFlag) g.hasVariants = true;
    }
  } else {
    const blinds = seedFromBlindsPriceList(rows);
    if (!blinds || blinds.size === 0) {
      console.error(
        "Excel: unrecognized format. Use Category + ProductName + Price + Stock columns, or the blinds list (product name, size column, unit cost, unit of sale)."
      );
      return;
    }
    groups = new Map();
    for (const [key, g0] of blinds) {
      const hasVariants = g0.lines.length >= 2;
      const lines = hasVariants ? g0.lines : [g0.lines[0]];
      groups.set(key, {
        category: g0.category,
        product: g0.product,
        hasVariants,
        lines,
      });
    }
  }

  for (const g of groups.values()) {
    if (g.lines.length >= 2) g.hasVariants = true;
    if (!g.hasVariants) {
      g.lines = [g.lines[0]];
    }
    if (g.hasVariants && g.lines.length < 2) {
      console.warn(`Skip "${g.product}": needs ≥2 variant rows`);
      continue;
    }

    for (const line of g.lines) {
      line.stock = IMPORT_STOCK;
    }

    const cat = await prisma.category.upsert({
      where: { name: g.category },
      update: {},
      create: { name: g.category },
    });

    const existing = await prisma.product.findFirst({
      where: { name: g.product, categoryId: cat.id },
      include: { variants: true },
    });

    if (existing) {
      // Never overwrite live stock: an existing product is left exactly as it is.
      console.log(`Already exists, left unchanged: ${g.product}`);
      continue;
    }

    await prisma.product.create({
      data: {
        name: g.product,
        categoryId: cat.id,
        hasVariants: g.hasVariants,
        isActive: true,
        variants: {
          create: g.lines.map((l) => ({
            size: l.size,
            price: l.price,
            stock: l.stock,
            unit: l.unit,
          })),
        },
      },
    });
    console.log(`Imported product: ${g.product} (${g.lines.length} variant(s), stock ${IMPORT_STOCK} each)`);
  }
}

/** Trade size bands for made-to-measure blinds (max width × max drop). Recess fit, 20–250 cm wide, 30–300 cm drop. */
const SIZE_BANDS = [
  { size: "Up to 60 × 120 cm", price: 64 },
  { size: "Up to 90 × 150 cm", price: 78 },
  { size: "Up to 120 × 180 cm", price: 94 },
  { size: "Up to 150 × 210 cm", price: 112 },
  { size: "Up to 200 × 250 cm", price: 139 },
  { size: "Up to 250 × 300 cm", price: 168 },
];

type SeedProduct = {
  name: string;
  code?: string;
  variants: { size: string; price: number; unit?: VariantUnit; unitDetail?: string }[];
};

async function upsertCatalogProducts(category: string, items: SeedProduct[]) {
  const cat = await prisma.category.upsert({
    where: { name: category },
    update: {},
    create: { name: category },
  });

  for (const item of items) {
    const existing = await prisma.product.findFirst({ where: { name: item.name, categoryId: cat.id } });
    if (existing) {
      // Never overwrite live stock or prices: an existing product is left exactly as it is.
      console.log(`${category}: already exists, left unchanged: ${item.name}`);
      continue;
    }
    await prisma.product.create({
      data: {
        name: item.name,
        code: item.code,
        categoryId: cat.id,
        hasVariants: item.variants.length >= 2,
        isActive: true,
        variants: {
          create: item.variants.map((v, i) => ({
            size: v.size,
            price: v.price,
            stock: IMPORT_STOCK,
            unit: v.unit ?? VariantUnit.PIECE,
            unitDetail: v.unitDetail,
            sortOrder: i,
          })),
        },
      },
    });
    console.log(`${category}: ${item.name} (${item.variants.length} variant(s))`);
  }
}

/** Lumina's honeycomb blackout blind: four fabric colours × two frame colours, priced by size band. */
async function seedBlackoutBlinds() {
  const fabrics = [
    { name: "White", code: "WH" },
    { name: "Cream", code: "CR" },
    { name: "Graphite", code: "GR" },
    { name: "Sky Blue", code: "SB" },
  ];
  const frames = [
    { name: "White", code: "W" },
    { name: "Graphite", code: "G" },
  ];
  const items: SeedProduct[] = [];
  for (const fabric of fabrics) {
    for (const frame of frames) {
      items.push({
        name: `Honeycomb Blackout Blind — ${fabric.name} / ${frame.name} frame`,
        code: `LUM-HB-${fabric.code}-${frame.code}`,
        variants: SIZE_BANDS,
      });
    }
  }
  await upsertCatalogProducts("Blackout Blinds", items);
}

/** Alternative opening directions (Top-down and Split) — Split carries a surcharge, as on the retail site. */
async function seedSpecialtyOpenings() {
  await upsertCatalogProducts("Top-Down & Split Blinds", [
    {
      name: "Top-Down Blackout Blind — Graphite / Graphite frame",
      code: "LUM-TD-GR",
      variants: SIZE_BANDS.map((b) => ({ size: b.size, price: b.price + 12 })),
    },
    {
      name: "Top-Down Blackout Blind — White / White frame",
      code: "LUM-TD-WH",
      variants: SIZE_BANDS.map((b) => ({ size: b.size, price: b.price + 12 })),
    },
    {
      name: "Split-Opening Blackout Blind — Graphite / Graphite frame",
      code: "LUM-SP-GR",
      variants: SIZE_BANDS.map((b) => ({ size: b.size, price: b.price + 38 })),
    },
    {
      name: "Split-Opening Blackout Blind — White / White frame",
      code: "LUM-SP-WH",
      variants: SIZE_BANDS.map((b) => ({ size: b.size, price: b.price + 38 })),
    },
  ]);
}

async function seedFramesAndFitting() {
  await upsertCatalogProducts("Frames & Fitting", [
    {
      name: "No-Drill Tension Mount Kit",
      code: "LUM-FIT-TMK",
      variants: [
        { size: "Single kit", price: 9 },
        { size: "Box of 10 kits", price: 79, unit: VariantUnit.BOX, unitDetail: "10 kits" },
      ],
    },
    {
      name: "Replacement Aluminium Frame Rail",
      code: "LUM-FIT-RAIL",
      variants: [
        { size: "White", price: 6.5, unit: VariantUnit.METER },
        { size: "Graphite", price: 6.5, unit: VariantUnit.METER },
      ],
    },
    {
      name: "Corner & End-Cap Set",
      code: "LUM-FIT-CAP",
      variants: [
        { size: "White — set of 4", price: 4 },
        { size: "Graphite — set of 4", price: 4 },
      ],
    },
    { name: "Measuring & Fitting Guide Pack", code: "LUM-FIT-GUIDE", variants: [{ size: "Pack of 50", price: 18, unit: VariantUnit.BOX }] },
  ]);
}

async function seedSamplesAndDisplay() {
  await upsertCatalogProducts("Samples & Display", [
    { name: "Fabric Swatch Set (4 colours)", code: "LUM-SMP-SW", variants: [{ size: "Standard", price: 6 }] },
    {
      name: "Honeycomb Fabric Roll",
      code: "LUM-SMP-ROLL",
      variants: [
        { size: "White — 250 cm wide", price: 22, unit: VariantUnit.ROLL },
        { size: "Cream — 250 cm wide", price: 22, unit: VariantUnit.ROLL },
        { size: "Graphite — 250 cm wide", price: 22, unit: VariantUnit.ROLL },
        { size: "Sky Blue — 250 cm wide", price: 22, unit: VariantUnit.ROLL },
      ],
    },
    { name: "Showroom Demo Blind (60 × 90 cm)", code: "LUM-SMP-DEMO", variants: [{ size: "Graphite / Graphite frame", price: 45 }] },
  ]);
}

async function main() {
  const adminName = (process.env.ADMIN_NAME ?? "Lumina Admin").trim();
  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@luminablackoutblinds.com").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "LuminaAdmin#2026!";
  const customerName = (process.env.CUSTOMER_NAME ?? "Demo Trade Buyer").trim();
  const customerEmail = (process.env.CUSTOMER_EMAIL ?? "buyer@example.com").trim().toLowerCase();
  const customerPassword = process.env.CUSTOMER_PASSWORD ?? "LuminaTrade#2026!";

  if (customerEmail === adminEmail) {
    throw new Error("CUSTOMER_EMAIL cannot be the same as ADMIN_EMAIL");
  }

  const rawUrl = process.env.DATABASE_URL ?? "";
  const masked = rawUrl.replace(/:([^:@/]{1,})@/, ":****@");
  console.log(`Seed using DATABASE_URL host: ${masked ? masked.split("@").pop()?.slice(0, 80) : "(missing)"}`);

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  const customerPasswordHash = await bcrypt.hash(customerPassword, 12);

  // Safe to run more than once: accounts that already exist are never changed or deleted, so running
  // the seed again on a live site cannot remove clients, unlink orders or reset passwords.
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (existingAdmin) {
    console.log(`Admin already exists, left unchanged: ${adminEmail}`);
  } else {
    await prisma.user.create({
      data: {
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: UserRole.ADMIN,
        status: UserStatus.APPROVED,
        approved: true,
      },
    });
    console.log(`Created admin: ${adminName} <${adminEmail}>`);
  }

  // SEED_DEMO_CUSTOMER=false skips the demo trade buyer (recommended for the live site).
  if (process.env.SEED_DEMO_CUSTOMER === "false") {
    console.log("SEED_DEMO_CUSTOMER=false: demo customer not created.");
  } else if (await prisma.user.findUnique({ where: { email: customerEmail } })) {
    console.log(`Demo customer already exists, left unchanged: ${customerEmail}`);
  } else {
    await prisma.user.create({
      data: {
        name: customerName,
        email: customerEmail,
        passwordHash: customerPasswordHash,
        role: UserRole.CUSTOMER,
        status: UserStatus.APPROVED,
        approved: true,
        businessName: "Northwind Interiors LLC",
        phone: "(512) 555-0142",
        city: "Austin, TX",
        postcode: "78701",
        deliveryAddress: ["Northwind Interiors LLC", "200 Congress Ave", "Austin, TX 78701"].join("\n"),
        invoiceAddress: ["Northwind Interiors LLC", "200 Congress Ave", "Austin, TX 78701"].join("\n"),
      },
    });
    console.log(`Created demo customer: ${customerName} <${customerEmail}> / ${customerPassword}`);
  }

  await seedBlackoutBlinds();
  await seedSpecialtyOpenings();
  await seedFramesAndFitting();
  await seedSamplesAndDisplay();

  const xlsxPath = resolveProductsXlsxPath();
  if (xlsxPath) {
    await seedFromProductsXlsx(xlsxPath);
  } else {
    console.log("No prisma/Products.xlsx — skip product import.");
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
