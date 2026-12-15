import { describe, expect, it } from "vitest";
import {
  buildCsv,
  createRationDesk,
  maskCnic,
  type FamilyInput,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

// One test for every acceptance criterion in specs/04-report/spec.md.
// Each test name starts with its criterion ID, for example "R22-a: ...".

const base: FamilyInput = {
  name: "Rashid Ali",
  cnic: "42101-1111111-1",
  phone: "03001112223",
  area: "Orangi",
  members: 4, // Small package
  income: 20000, // eligible: 20000 <= 8000 x 4
};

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

/** Serves the given CNICs on the given date and fails the test if a ration is refused. */
function serve(desk: RationDesk, cnic: string, date: string): void {
  expect(desk.distribute(cnic, date).ok).toBe(true);
}

describe("Feature 4: Monthly report", () => {
  // --- R22: only the chosen month is counted ---
  it("R22-a: 3 rations in December and 2 in November (one on 30 Nov) -> December shows 3", () => {
    const desk = newDesk();
    reg(desk);
    reg(desk, { cnic: "42101-2222222-2" });
    reg(desk, { cnic: "42101-3333333-3" });
    reg(desk, { cnic: "42101-4444444-4" });
    reg(desk, { cnic: "42101-5555555-5" });
    fill(desk);

    serve(desk, "42101-1111111-1", "2026-12-05");
    serve(desk, "42101-2222222-2", "2026-12-14");
    serve(desk, "42101-3333333-3", "2026-12-28");
    serve(desk, "42101-4444444-4", "2026-11-15");
    serve(desk, "42101-5555555-5", "2026-11-30"); // month end must land in November

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(3);
    expect(desk.getMonthlyReport("2026-11").familiesServed).toBe(2);
  });

  it("R22-b: a month with no rations at all shows 0", () => {
    const desk = newDesk();
    reg(desk);
    fill(desk);

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(0);
  });

  // --- R23: every area appears, even with 0 ---
  it("R23-a: 2 served in Orangi and 1 in Lyari -> all five areas with the right counts", () => {
    const desk = newDesk();
    reg(desk, { area: "Orangi" });
    reg(desk, { cnic: "42101-2222222-2", area: "Orangi" });
    reg(desk, { cnic: "42101-3333333-3", area: "Lyari" });
    fill(desk);

    serve(desk, "42101-1111111-1", "2026-12-05");
    serve(desk, "42101-2222222-2", "2026-12-14");
    serve(desk, "42101-3333333-3", "2026-12-20");

    expect(desk.getMonthlyReport("2026-12").byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 2,
      Korangi: 0,
      Lyari: 1,
      Malir: 0,
    });
  });

  // --- R24: stock used from the recorded packages ---
  it("R24-a: 2 Small packages in the month -> flour 20, rice 10, sugar 4, oil 4, daal 4", () => {
    const desk = newDesk();
    reg(desk);
    reg(desk, { cnic: "42101-2222222-2" });
    fill(desk);

    serve(desk, "42101-1111111-1", "2026-12-05");
    serve(desk, "42101-2222222-2", "2026-12-14");

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R24-b: every ration happened in November -> the December report shows 0 for every item", () => {
    const desk = newDesk();
    reg(desk);
    reg(desk, { cnic: "42101-2222222-2" });
    fill(desk);

    serve(desk, "42101-1111111-1", "2026-11-10");
    serve(desk, "42101-2222222-2", "2026-11-25");

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  // --- R25: eligible families not served, registration order ---
  it("R25-a: A, B, C registered in order and only B served -> not-served is A then C", () => {
    const desk = newDesk();
    reg(desk, { name: "Family A", cnic: "42101-1111111-1" });
    reg(desk, { name: "Family B", cnic: "42101-2222222-2" });
    reg(desk, { name: "Family C", cnic: "42101-3333333-3" });
    fill(desk);

    serve(desk, "42101-2222222-2", "2026-12-14");

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([
      "42101-1111111-1",
      "42101-3333333-3",
    ]);
  });

  it("R25-b: every eligible family was served -> the not-served list is empty", () => {
    const desk = newDesk();
    reg(desk);
    reg(desk, { cnic: "42101-2222222-2" });
    fill(desk);

    serve(desk, "42101-1111111-1", "2026-12-05");
    serve(desk, "42101-2222222-2", "2026-12-14");

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([]);
  });

  it("R25-c: a review family that was not served is NOT on the not-served list", () => {
    const desk = newDesk();
    reg(desk, { name: "Eligible waiting", cnic: "42101-1111111-1" }); // eligible, not served
    reg(desk, { name: "Needs review", cnic: "42101-2222222-2", income: 40000 }); // review
    reg(desk, { name: "Eligible served", cnic: "42101-3333333-3" }); // eligible, served
    fill(desk);

    serve(desk, "42101-3333333-3", "2026-12-14");

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual(["42101-1111111-1"]);
  });

  // --- R26: the CSV carries the same numbers as the screen ---
  it("R26-a: the CSV has the same families-served number, five area rows and five item rows", () => {
    const desk = newDesk();
    reg(desk, { area: "Orangi" });
    reg(desk, { cnic: "42101-2222222-2", area: "Orangi" });
    reg(desk, { cnic: "42101-3333333-3", area: "Lyari" });
    // Not served, and the name contains a comma (must be quoted for Excel).
    reg(desk, { name: "Ali, Khan", cnic: "42101-4444444-4", area: "Korangi" });
    fill(desk);

    serve(desk, "42101-1111111-1", "2026-12-05");
    serve(desk, "42101-2222222-2", "2026-12-14");
    serve(desk, "42101-3333333-3", "2026-12-20");

    const report = desk.getMonthlyReport("2026-12");
    const csv = buildCsv(report, "2026-12", [
      { cnic: "42101-4444444-4", name: "Ali, Khan" },
    ]);
    const lines = csv.split(/\r?\n/);

    // The same families-served number as the screen.
    expect(lines).toContain("Families served,3");

    // The same five area rows as the screen (all five, even 0).
    expect(lines).toContain("Naya Nazimabad,0");
    expect(lines).toContain("Orangi,2");
    expect(lines).toContain("Korangi,0");
    expect(lines).toContain("Lyari,1");
    expect(lines).toContain("Malir,0");

    // The same five item rows as the screen (3 Small packages).
    expect(lines).toContain("Flour,30");
    expect(lines).toContain("Rice,15");
    expect(lines).toContain("Sugar,6");
    expect(lines).toContain("Oil,6");
    expect(lines).toContain("Daal,6");

    // Not-served family: name (quoted, comma inside) and masked CNIC only.
    expect(csv).toContain('"Ali, Khan"');
    expect(csv).toContain(maskCnic("42101-4444444-4"));
    expect(csv).not.toContain("42101-4444444-4"); // full CNIC never in the file
    expect(csv).not.toContain("42101-1111111-1"); // served families are not in it either
  });

  it("R26-b: a month with no data still produces a complete CSV with zeros", () => {
    const desk = newDesk(); // no families, no rations
    const report = desk.getMonthlyReport("2027-01");
    const csv = buildCsv(report, "2027-01", []);
    const lines = csv.split(/\r?\n/);

    expect(csv.length).toBeGreaterThan(0); // not an empty file
    expect(lines).toContain("Families served,0");

    for (const area of ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"]) {
      expect(lines).toContain(`${area},0`);
    }
    for (const item of ["Flour", "Rice", "Sugar", "Oil", "Daal"]) {
      expect(lines).toContain(`${item},0`);
    }
    expect(lines).toContain("Name,CNIC"); // the not-served section is there, just with no rows
  });
});
