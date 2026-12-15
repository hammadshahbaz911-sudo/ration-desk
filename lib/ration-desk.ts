/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** The unit each item is counted in: kg for flour, rice, sugar and daal, litres for oil. */
export const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

/**
 * An item is running low when less is left than one Large package needs (R14).
 * Exactly at this level is NOT low: one large family can still be served.
 * PROPOSED in specs/02-stock/spec.md section 7, waiting for the client meeting.
 */
export const LOW_STOCK: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

/** One Small package (1 to 4 members) and one Large package (5 or more) — R13. */
export const PACKAGES = {
  small: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  large: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
} as const;

/** The package a family of this size gets: Small for 1 to 4 members, Large for 5 or more (R13). */
export function packageFor(members: number): Record<Item, number> {
  return members >= 5 ? { ...PACKAGES.large } : { ...PACKAGES.small };
}

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** One ration that was handed out. The monthly report (feature 4) reads this list. */
type RationRecord = {
  cnic: string;
  date: string; // "2026-12-14"
  slip: string; // "SL-0001"
  package: Record<Item, number>;
};

/** The data one desk keeps. */
type DeskDataShape = {
  families: Family[];
  stock: Record<Item, number>;
  rations: RationRecord[];
  slipCounter: number;
};

/** Stock starts at 0 for every item we keep (R11). */
function emptyStock(): Record<Item, number> {
  const stock = {} as Record<Item, number>;
  for (const item of ITEMS) stock[item] = 0;
  return stock;
}

function emptyData(): DeskDataShape {
  return { families: [], stock: emptyStock(), rations: [], slipCounter: 0 };
}

function isFamilies(value: unknown): value is Family[] {
  return Array.isArray(value);
}

/**
 * Copies saved data into this desk. Data saved by an older version may have
 * no stock, rations or slip counter yet, and a bad number must never become
 * a negative stock (R15): anything missing or wrong falls back to its start value.
 */
function toDeskData(saved: DeskData): DeskDataShape {
  const value = (typeof saved === "object" && saved !== null ? saved : {}) as Record<string, unknown>;
  const stock = emptyStock();
  const savedStock =
    typeof value.stock === "object" && value.stock !== null ? (value.stock as Record<string, unknown>) : {};
  for (const item of ITEMS) {
    const amount = savedStock[item];
    if (typeof amount === "number" && Number.isFinite(amount) && amount >= 0) {
      stock[item] = amount;
    }
  }
  const rations = Array.isArray(value.rations) ? [...value.rations] : [];
  const savedCounter = value.slipCounter;
  const slipCounter =
    typeof savedCounter === "number" && Number.isInteger(savedCounter) && savedCounter >= 0
      ? savedCounter
      : rations.length;
  return {
    families: isFamilies(value.families) ? [...value.families] : [],
    stock,
    rations: rations as RationRecord[],
    slipCounter,
  };
}

/** Checks the fields (R1 to R6). Returns a clear message, or null when all is well. */
function validate(input: FamilyInput): string | null {
  if (input.name.trim().length === 0) {
    return "Name of the head of the family is required.";
  }
  if (!/^\d{5}-\d{7}-\d$/.test(input.cnic.trim())) {
    return "CNIC must look like 42101-1234567-1 (5 digits, dash, 7 digits, dash, 1 digit).";
  }
  const phone = input.phone.trim();
  if (!/^\d{11}$/.test(phone) || !phone.startsWith("03")) {
    return "Phone must be 11 digits and start with 03, like 03001234567.";
  }
  if (!(AREAS as readonly string[]).includes(input.area)) {
    return "Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.";
  }
  if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
    return "Family members must be a whole number from 1 to 20.";
  }
  if (!Number.isInteger(input.income) || input.income < 0) {
    return "Monthly income must be a whole number of rupees.";
  }
  return null;
}

/**
 * Status by income per person (R8). Uses whole-number comparison so a
 * fractional per-person value can never flip a limit:
 *   income <= 8000  x members  -> eligible
 *   income <= 12000 x members  -> review
 *   otherwise                  -> not eligible
 */
function decideStatus(input: FamilyInput): Status {
  if (input.income <= 8000 * input.members) return "eligible";
  if (input.income <= 12000 * input.members) return "review";
  return "not_eligible";
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const parts = cnic.split("-");
  if (parts.length !== 3) return cnic;
  return `${parts[0]}-${"*".repeat(parts[1].length)}-${parts[2]}`;
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  // Each desk keeps its own data: copy what was saved, never share it.
  const data: DeskDataShape = toDeskData(saved);

  return {
    registerFamily(input) {
      const error = validate(input);
      if (error) return { ok: false, error };
      const cnic = input.cnic.trim();
      if (data.families.some((f) => f.cnic === cnic)) {
        return { ok: false, error: "This CNIC is already registered." };
      }
      const family: Family = {
        ...input,
        name: input.name.trim(),
        cnic,
        phone: input.phone.trim(),
        status: decideStatus(input),
      };
      data.families.push(family);
      return { ok: true, status: family.status };
    },
    getFamily(cnic) {
      const wanted = cnic.trim();
      const found = data.families.find((f) => f.cnic === wanted);
      return found ? { ...found } : undefined;
    },
    addStock(item, quantity) {
      if (!(ITEMS as readonly string[]).includes(item)) {
        return { ok: false, error: "We keep only flour, rice, sugar, oil and daal." };
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "Quantity must be a whole number above 0, like 50." };
      }
      data.stock[item as Item] += quantity;
      return { ok: true };
    },
    getStock() {
      return { ...data.stock };
    },
    getLowStockItems() {
      // Recomputed from the current stock every time, never stored (plan section 7).
      return ITEMS.filter((item) => data.stock[item] < LOW_STOCK[item]);
    },
    distribute(cnic, date) {
      // Input check first: without a date like "2026-12-14" no month can be compared.
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return { ok: false, error: "Date must look like 2026-12-14." };
      }
      // Check order (spec section 7): not registered, then status, then this month, then stock.
      const wanted = cnic.trim();
      const family = data.families.find((f) => f.cnic === wanted);
      if (!family) {
        return { ok: false, error: "This CNIC is not registered." };
      }
      if (family.status === "review") {
        return {
          ok: false,
          error: "This family's status is review: a supervisor must check first. No ration yet.",
        };
      }
      if (family.status === "not_eligible") {
        return { ok: false, error: "This family's status is not eligible, so no ration is given." };
      }
      const month = date.slice(0, 7);
      if (data.rations.some((r) => r.cnic === family.cnic && r.date.slice(0, 7) === month)) {
        return { ok: false, error: "This family already received ration this month." };
      }
      // Not enough stock: the whole ration is refused and nothing changes (R19).
      const pkg = packageFor(family.members);
      const short = ITEMS.filter((item) => data.stock[item] < pkg[item]);
      if (short.length > 0) {
        return { ok: false, error: `Not enough stock: ${short.join(", ")}. Add stock first.` };
      }
      // The shelf goes down by exactly the package (R20).
      for (const item of ITEMS) {
        data.stock[item] -= pkg[item];
      }
      data.slipCounter += 1;
      const slip = `SL-${String(data.slipCounter).padStart(4, "0")}`;
      data.rations.push({ cnic: family.cnic, date, slip, package: { ...pkg } });
      return { ok: true, slip, package: pkg };
    },
    getMonthlyReport(month) {
      // Only the rations of the chosen month count (R22): "2026-12" matches the date's first 7 chars.
      const inMonth = data.rations.filter((r) => r.date.slice(0, 7) === month);
      const byArea = {} as Record<Area, number>;
      for (const area of AREAS) byArea[area] = 0; // every area shows, even 0 (R23)
      for (const ration of inMonth) {
        const family = data.families.find((f) => f.cnic === ration.cnic);
        if (family && (AREAS as readonly string[]).includes(family.area)) {
          byArea[family.area as Area] += 1;
        }
      }
      // Stock used: the sum of the packages that went out this month (R24).
      const stockUsed = emptyStock();
      for (const ration of inMonth) {
        for (const item of ITEMS) stockUsed[item] += ration.package[item] ?? 0; // R24
      }
      // Eligible families that got nothing this month, in registration order (R25).
      const servedThisMonth = new Set(inMonth.map((r) => r.cnic));
      const notServed = data.families
        .filter((f) => f.status === "eligible" && !servedThisMonth.has(f.cnic))
        .map((f) => f.cnic);
      return { familiesServed: inMonth.length, byArea, stockUsed, notServed };
    },
    getData() {
      return {
        families: data.families.map((f) => ({ ...f })),
        stock: { ...data.stock },
        rations: data.rations.map((r) => ({ ...r, package: { ...r.package } })),
        slipCounter: data.slipCounter,
      };
    },
  };
}

/**
 * Turns a monthly report into the CSV text the Download button saves (R26).
 * Pure function: same report, month and families in -> same text out, no browser needed to test it.
 * The families list is only used for the not-served names (spec section 7).
 */
export function buildCsv(
  report: MonthlyReport,
  month: string,
  families: Array<{ cnic: string; name: string }> = [],
): string {
  const cell = (value: string | number): string => {
    const text = String(value);
    // A comma, quote or newline inside a value must be quoted so Excel keeps one column (spec section 5).
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const lines: string[] = [];
  lines.push(`Ration report,${cell(month)}`);
  lines.push(`Families served,${report.familiesServed}`);
  lines.push("Area,Served");
  for (const area of AREAS) lines.push(`${cell(area)},${report.byArea[area]}`);
  lines.push("Item,Used");
  for (const item of ITEMS) {
    lines.push(`${cell(item.charAt(0).toUpperCase() + item.slice(1))},${report.stockUsed[item]}`);
  }
  lines.push("Not served");
  lines.push("Name,CNIC");
  for (const cnic of report.notServed) {
    const family = families.find((f) => f.cnic === cnic);
    lines.push(`${cell(family?.name ?? "")},${cell(maskCnic(cnic))}`);
  }
  return lines.join("\n");
}
