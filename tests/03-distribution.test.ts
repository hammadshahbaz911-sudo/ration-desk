import { describe, expect, it } from "vitest";
import { createRationDesk, type FamilyInput, type Item, type RationDesk } from "@/lib/ration-desk";

// One test for every acceptance criterion in specs/03-distribution/spec.md.
// Each test name starts with its criterion ID, for example "R18-a: ...".

const base: FamilyInput = {
  name: "Rashid Ali",
  cnic: "42101-1111111-1",
  phone: "03001112223",
  area: "Orangi",
  members: 4, // Small package
  income: 20000, // eligible: 20000 <= 8000 x 4
};

const TODAY = "2026-12-14";

function newDesk(): RationDesk {
  return createRationDesk();
}

/** Registers a family and fails the test if the registration is refused. */
function reg(desk: RationDesk, patch: Partial<FamilyInput> = {}): void {
  const result = desk.registerFamily({ ...base, ...patch });
  expect(result.ok).toBe(true);
}

/** Fills the shelf with the given amounts on top of a generous default. */
function fill(desk: RationDesk, amounts: Partial<Record<Item, number>> = {}): void {
  const full: Record<Item, number> = { flour: 100, rice: 60, sugar: 30, oil: 30, daal: 30, ...amounts };
  for (const item of ["flour", "rice", "sugar", "oil", "daal"] as Item[]) {
    expect(desk.addStock(item, full[item]).ok).toBe(true);
  }
}

describe("Feature 3: Distribution day", () => {
  // --- R16: only eligible families get ration ---
  it("R16-a: a review family is refused, stock is unchanged and no slip is used", () => {
    const desk = newDesk();
    reg(desk, { income: 40000 }); // review: 8000x4 < 40000 <= 12000x4
    fill(desk);
    const before = desk.getStock();

    const result = desk.distribute(base.cnic, TODAY);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(before);
    expect(result).not.toHaveProperty("slip");

    // The refusal used no slip number: the next real ration is still SL-0001.
    reg(desk, { cnic: "42101-2222222-2" });
    const accepted = desk.distribute("42101-2222222-2", TODAY);
    expect(accepted).toMatchObject({ ok: true, slip: "SL-0001" });
  });

  it("R16-b: a not-eligible family is refused and nothing changes", () => {
    const desk = newDesk();
    reg(desk, { income: 60000 }); // not eligible: 60000 > 12000x4
    fill(desk);
    const before = desk.getStock();

    const result = desk.distribute(base.cnic, TODAY);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(before);
  });

  it("R16-c: an eligible family with enough stock is accepted", () => {
    const desk = newDesk();
    reg(desk);
    fill(desk);
    const result = desk.distribute(base.cnic, TODAY);
    expect(result.ok).toBe(true);
  });

  it("R16-d: status is checked before stock (the message is about the status)", () => {
    const desk = newDesk();
    reg(desk, { income: 40000 }); // review
    // No stock at all: if stock were checked first, the message would be about stock.

    const result = desk.distribute(base.cnic, TODAY);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/status|review|supervisor/i);
      expect(result.error).not.toMatch(/stock|enough/i);
    }
  });

  // --- R17: the CNIC must be registered ---
  it("R17-a: an unregistered CNIC is refused as not registered", () => {
    const desk = newDesk();
    fill(desk);
    const result = desk.distribute("42101-9999999-9", TODAY);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/not registered|register/i);
    expect(desk.getStock()).toEqual({ flour: 100, rice: 60, sugar: 30, oil: 30, daal: 30 });
  });

  // --- R18: once a month ---
  it("R18-a: a second ration in the same month is refused", () => {
    const desk = newDesk();
    reg(desk);
    fill(desk);
    expect(desk.distribute(base.cnic, "2026-12-10").ok).toBe(true);

    const second = desk.distribute(base.cnic, "2026-12-20");
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error).toMatch(/month/i);
  });

  it("R18-b: ration on 30 Nov then 1 Dec is allowed (different months)", () => {
    const desk = newDesk();
    reg(desk);
    fill(desk);
    expect(desk.distribute(base.cnic, "2026-11-30").ok).toBe(true);
    expect(desk.distribute(base.cnic, "2026-12-01").ok).toBe(true);
  });

  it("R18-c: an earlier date in the same month is still refused", () => {
    const desk = newDesk();
    reg(desk);
    fill(desk);
    expect(desk.distribute(base.cnic, "2026-12-20").ok).toBe(true);

    const earlier = desk.distribute(base.cnic, "2026-12-05");
    expect(earlier.ok).toBe(false);
    if (!earlier.ok) expect(earlier.error).toMatch(/month/i);
  });

  // --- R19: the package for the size, all or nothing ---
  it("R19-a: stock exactly enough for a Small package is accepted", () => {
    const desk = newDesk();
    reg(desk);
    fill(desk, { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    const result = desk.distribute(base.cnic, TODAY);
    expect(result.ok).toBe(true);
  });

  it("R19-b: one kg of flour short is refused and every amount stays as it was", () => {
    const desk = newDesk();
    reg(desk);
    fill(desk, { flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });
    const before = desk.getStock();

    const result = desk.distribute(base.cnic, TODAY);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/stock|enough/i);
    expect(desk.getStock()).toEqual(before);
  });

  it("R19-c: a family of 5 gets the Large package", () => {
    const desk = newDesk();
    reg(desk, { members: 5, income: 30000 }); // eligible: 30000 <= 8000x5
    fill(desk);
    const result = desk.distribute(base.cnic, TODAY);
    expect(result).toMatchObject({
      ok: true,
      package: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    });
  });

  // --- R20: the shelf goes down by exactly the package ---
  it("R20-a: stock is reduced by exactly the package amounts", () => {
    const desk = newDesk();
    reg(desk);
    fill(desk, { flour: 100, rice: 60, sugar: 30, oil: 30, daal: 30 });

    const result = desk.distribute(base.cnic, TODAY);
    expect(result.ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 90, rice: 55, sugar: 28, oil: 28, daal: 28 });
  });

  // --- R21: slip numbers ---
  it("R21-a: the first ration gets slip SL-0001", () => {
    const desk = newDesk();
    reg(desk);
    fill(desk);
    const result = desk.distribute(base.cnic, TODAY);
    expect(result).toMatchObject({ ok: true, slip: "SL-0001" });
  });

  it("R21-b: refusals do not use slip numbers (SL-0001, SL-0002, refusals, then SL-0003)", () => {
    const desk = newDesk();
    reg(desk); // family A
    reg(desk, { cnic: "42101-2222222-2" }); // family B
    reg(desk, { cnic: "42101-3333333-3" }); // family C
    fill(desk);

    expect(desk.distribute(base.cnic, TODAY)).toMatchObject({ ok: true, slip: "SL-0001" });
    expect(desk.distribute("42101-2222222-2", TODAY)).toMatchObject({ ok: true, slip: "SL-0002" });

    // Three refusals: unknown CNIC, family A again (same month), unknown CNIC again.
    expect(desk.distribute("42101-9999999-9", TODAY).ok).toBe(false);
    expect(desk.distribute(base.cnic, TODAY).ok).toBe(false);
    expect(desk.distribute("42101-8888888-8", TODAY).ok).toBe(false);

    const next = desk.distribute("42101-3333333-3", TODAY);
    expect(next).toMatchObject({ ok: true, slip: "SL-0003" });
  });

  it("R21-c: a refused ration produces no slip at all", () => {
    const desk = newDesk();
    fill(desk);
    const refused = desk.distribute("42101-9999999-9", TODAY);
    expect(refused.ok).toBe(false);
    expect(refused).not.toHaveProperty("slip");

    reg(desk);
    const accepted = desk.distribute(base.cnic, TODAY);
    expect(accepted).toMatchObject({ ok: true, slip: "SL-0001" });
  });
});
