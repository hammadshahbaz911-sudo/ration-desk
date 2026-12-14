import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS, ITEM_UNITS, packageFor, type RationDesk } from "@/lib/ration-desk";

// One test for every acceptance criterion in specs/02-stock/spec.md.
// Each test name starts with its criterion ID, for example "R12-a: ...".

function newDesk(): RationDesk {
  return createRationDesk();
}

/** Adds one valid quantity, or fails the test if the add is refused. */
function add(desk: RationDesk, item: string, quantity: number): void {
  const result = desk.addStock(item, quantity);
  expect(result.ok).toBe(true);
}

describe("Feature 2: Stock", () => {
  // --- R11: exactly five items, all start at 0 ---
  it("R11-a: a new desk starts with all five items at 0", () => {
    const stock = newDesk().getStock();
    expect(stock).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R11-b: the item list is exactly the five items with their units", () => {
    const desk = newDesk();
    // No more, no fewer than the five items we keep.
    expect(Object.keys(desk.getStock())).toEqual([...ITEMS]);
    // flour, rice, sugar and daal are counted in kg, oil in litres.
    expect(ITEM_UNITS).toEqual({
      flour: "kg",
      rice: "kg",
      sugar: "kg",
      oil: "litres",
      daal: "kg",
    });
  });

  // --- R12: adding stock ---
  it("R12-a: given rice 0, adding 50 sets rice to 50", () => {
    const desk = newDesk();
    add(desk, "rice", 50);
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-b: adding twice accumulates (50 + 20 = 70)", () => {
    const desk = newDesk();
    add(desk, "rice", 50);
    add(desk, "rice", 20);
    expect(desk.getStock().rice).toBe(70);
  });

  it("R12-c: adding 0 is refused and rice stays 50", () => {
    const desk = newDesk();
    add(desk, "rice", 50);
    const result = desk.addStock("rice", 0);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-d: adding -5 is refused and rice stays 50", () => {
    const desk = newDesk();
    add(desk, "rice", 50);
    const result = desk.addStock("rice", -5);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-e: adding 2.5 is refused and rice stays 50", () => {
    const desk = newDesk();
    add(desk, "rice", 50);
    const result = desk.addStock("rice", 2.5);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-f: adding 10 of an item we do not keep ('coal') is refused", () => {
    const desk = newDesk();
    add(desk, "rice", 50);
    const result = desk.addStock("coal", 10);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getStock().rice).toBe(50);
    expect(Object.keys(desk.getStock())).not.toContain("coal");
  });

  // --- R13: the package by family size ---
  it("R13-a: a family of 4 members gets the Small package", () => {
    expect(packageFor(4)).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("R13-b: a family of 5 members gets the Large package", () => {
    expect(packageFor(5)).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  it("R13-c: a family of 1 is Small and a family of 20 is Large", () => {
    expect(packageFor(1)).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    expect(packageFor(20)).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  // --- R14: the low-stock warning ---
  it("R14-a: flour 19 kg is named as running low", () => {
    const desk = newDesk();
    add(desk, "flour", 19);
    expect(desk.getLowStockItems()).toContain("flour");
  });

  it("R14-b: flour exactly 20 kg (one Large package) is NOT low", () => {
    const desk = newDesk();
    add(desk, "flour", 20);
    expect(desk.getLowStockItems()).not.toContain("flour");
  });

  it("R14-c: every item at its low level means an empty warning", () => {
    const desk = newDesk();
    add(desk, "flour", 20);
    add(desk, "rice", 10);
    add(desk, "sugar", 4);
    add(desk, "oil", 4);
    add(desk, "daal", 4);
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-d: flour 19 and oil 1 are both named when the rest are high", () => {
    const desk = newDesk();
    add(desk, "flour", 19);
    add(desk, "rice", 10);
    add(desk, "sugar", 4);
    add(desk, "oil", 1);
    add(desk, "daal", 4);
    expect(desk.getLowStockItems()).toEqual(["flour", "oil"]);
  });

  // --- R15: stock never goes below 0 ---
  it("R15-a: no item is ever below 0", () => {
    const desk = newDesk();
    for (const value of Object.values(desk.getStock())) {
      expect(value).toBeGreaterThanOrEqual(0);
    }
    add(desk, "flour", 5);
    for (const value of Object.values(desk.getStock())) {
      expect(value).toBeGreaterThanOrEqual(0);
    }
  });

  it("R15-b: a refused add (0, -5, 2.5 or unknown item) changes nothing", () => {
    const desk = newDesk();
    add(desk, "flour", 30);
    add(desk, "rice", 50);
    add(desk, "sugar", 8);
    add(desk, "oil", 6);
    add(desk, "daal", 7);
    const before = desk.getStock();

    for (const [item, quantity] of [
      ["rice", 0],
      ["rice", -5],
      ["rice", 2.5],
      ["coal", 10],
    ] as const) {
      const result = desk.addStock(item, quantity);
      expect(result.ok).toBe(false);
      expect(desk.getStock()).toEqual(before);
    }
  });
});
