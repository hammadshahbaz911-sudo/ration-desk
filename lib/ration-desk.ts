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

/** The data one desk keeps. Later features add stock and rations here. */
type DeskDataShape = {
  families: Family[];
};

function emptyData(): DeskDataShape {
  return { families: [] };
}

function isDeskData(value: unknown): value is DeskDataShape {
  if (typeof value !== "object" || value === null) return false;
  return Array.isArray((value as { families?: unknown }).families);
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
  const data: DeskDataShape = isDeskData(saved) ? { families: [...saved.families] } : emptyData();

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
    addStock() {
      throw new Error("Not built yet");
    },
    getStock() {
      throw new Error("Not built yet");
    },
    getLowStockItems() {
      throw new Error("Not built yet");
    },
    distribute() {
      throw new Error("Not built yet");
    },
    getMonthlyReport() {
      throw new Error("Not built yet");
    },
    getData() {
      return { families: data.families.map((f) => ({ ...f })) };
    },
  };
}
