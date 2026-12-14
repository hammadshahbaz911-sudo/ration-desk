import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, type FamilyInput, type RationDesk } from "@/lib/ration-desk";

// One test for every acceptance criterion in specs/01-families/spec.md.
// Each test name starts with its criterion ID, for example "R8-a: ...".

const base: FamilyInput = {
  name: "Rashid Ali",
  cnic: "42101-1111111-1",
  phone: "03001112223",
  area: "Orangi",
  members: 4,
  income: 20000,
};

function newDesk(): RationDesk {
  return createRationDesk();
}

function reg(desk: RationDesk, patch: Partial<FamilyInput> = {}) {
  return desk.registerFamily({ ...base, ...patch });
}

describe("Feature 1: Families", () => {
  // --- R1: name of the head of the family ---
  it("R1-a: a complete valid family is registered as eligible", () => {
    const desk = newDesk();
    const result = reg(desk);
    expect(result).toMatchObject({ ok: true, status: "eligible" });
    expect(desk.getFamily(base.cnic)?.name).toBe("Rashid Ali");
  });

  it("R1-b: an empty name is refused with a message about the name", () => {
    const desk = newDesk();
    const result = reg(desk, { name: "   " });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/name/i);
    expect(desk.getFamily(base.cnic)).toBeUndefined();
  });

  // --- R2: CNIC format 42101-1234567-1 ---
  it("R2-a: a CNIC without dashes is refused", () => {
    const desk = newDesk();
    const result = reg(desk, { cnic: "4210111111111" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("4210111111111")).toBeUndefined();
  });

  it("R2-b: a CNIC with a two-digit last part is refused", () => {
    const desk = newDesk();
    const result = reg(desk, { cnic: "42101-1111111-11" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1111111-11")).toBeUndefined();
  });

  it("R2-c: a CNIC in the right format is accepted", () => {
    const desk = newDesk();
    expect(reg(desk, { cnic: "42101-1111111-1" }).ok).toBe(true);
  });

  // --- R3: phone 11 digits starting with 03 ---
  it("R3-a: a 10-digit phone is refused", () => {
    const desk = newDesk();
    expect(reg(desk, { phone: "0300123456" }).ok).toBe(false);
    expect(desk.getFamily(base.cnic)).toBeUndefined();
  });

  it("R3-b: a 12-digit phone is refused", () => {
    const desk = newDesk();
    expect(reg(desk, { phone: "030012345678" }).ok).toBe(false);
    expect(desk.getFamily(base.cnic)).toBeUndefined();
  });

  it("R3-c: 11 digits that do not start with 03 are refused", () => {
    const desk = newDesk();
    expect(reg(desk, { phone: "40012345678" }).ok).toBe(false);
    expect(desk.getFamily(base.cnic)).toBeUndefined();
  });

  it("R3-d: an 11-digit phone starting with 03 is accepted", () => {
    const desk = newDesk();
    expect(reg(desk, { phone: "03001234567" }).ok).toBe(true);
  });

  // --- R4: one of the five areas ---
  it("R4-a: an area that is not one of the five is refused", () => {
    const desk = newDesk();
    expect(reg(desk, { area: "Sukkur" }).ok).toBe(false);
    expect(desk.getFamily(base.cnic)).toBeUndefined();
  });

  it("R4-b: each of the five areas is accepted", () => {
    for (const area of ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"]) {
      const desk = newDesk();
      expect(reg(desk, { area }).ok, `area ${area}`).toBe(true);
    }
  });

  // --- R5: members, whole number 1 to 20 ---
  it("R5-a: members 1 is accepted (low limit)", () => {
    expect(reg(newDesk(), { members: 1 }).ok).toBe(true);
  });

  it("R5-b: members 0 is refused (just below the limit)", () => {
    expect(reg(newDesk(), { members: 0 }).ok).toBe(false);
  });

  it("R5-c: members 20 is accepted (high limit)", () => {
    expect(reg(newDesk(), { members: 20 }).ok).toBe(true);
  });

  it("R5-d: members 21 is refused (just above the limit)", () => {
    expect(reg(newDesk(), { members: 21 }).ok).toBe(false);
  });

  it("R5-e: members 2.5 is refused (not a whole number)", () => {
    expect(reg(newDesk(), { members: 2.5 }).ok).toBe(false);
  });

  // --- R6: monthly income, whole number of rupees ---
  it("R6-a: income 20000 is accepted", () => {
    expect(reg(newDesk(), { income: 20000 }).ok).toBe(true);
  });

  it("R6-b: income -500 is refused", () => {
    expect(reg(newDesk(), { income: -500 }).ok).toBe(false);
  });

  it("R6-c: income 20000.5 is refused (not a whole number)", () => {
    expect(reg(newDesk(), { income: 20000.5 }).ok).toBe(false);
  });

  // --- R7: the same CNIC cannot be registered twice ---
  it("R7-a: a second registration of the same CNIC is refused and the first family stays as it was", () => {
    const desk = newDesk();
    expect(reg(desk).ok).toBe(true);
    const second = reg(desk, { name: "Imran Saab", phone: "03009998887" });
    expect(second.ok).toBe(false);
    expect(desk.getFamily(base.cnic)?.name).toBe("Rashid Ali");
    expect(desk.getFamily(base.cnic)?.phone).toBe("03001112223");
  });

  // --- R8: status by income per person ---
  it("R8-a: family of 4 with income 32000 (exactly 8000 each) is eligible", () => {
    expect(reg(newDesk(), { members: 4, income: 32000 })).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R8-b: family of 4 with income 31999 (just below 8000 each) is eligible", () => {
    expect(reg(newDesk(), { members: 4, income: 31999 })).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R8-c: family of 4 with income 32001 (just above 8000 each) is review", () => {
    expect(reg(newDesk(), { members: 4, income: 32001 })).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-d: family of 4 with income 48000 (exactly 12000 each) is review", () => {
    expect(reg(newDesk(), { members: 4, income: 48000 })).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-e: family of 4 with income 48001 (just above 12000 each) is not eligible", () => {
    expect(reg(newDesk(), { members: 4, income: 48001 })).toMatchObject({ ok: true, status: "not_eligible" });
  });

  it("R8-f: family of 5 with income 40000 (exactly 8000 each) is eligible", () => {
    expect(reg(newDesk(), { members: 5, income: 40000 })).toMatchObject({ ok: true, status: "eligible" });
  });

  // --- R9: the CNIC is always masked ---
  it("R9-a: maskCnic hides the middle of the CNIC", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R9-b: a stored family shows a masked CNIC, never the full one", () => {
    const desk = newDesk();
    expect(reg(desk).ok).toBe(true);
    const family = desk.getFamily(base.cnic);
    expect(family).toBeDefined();
    expect(maskCnic(family!.cnic)).toBe("42101-*******-1");
  });

  // --- R10: nothing is saved when something is wrong ---
  it("R10-a: a refused registration saves nothing", () => {
    const desk = newDesk();
    const result = reg(desk, { phone: "12345" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getFamily(base.cnic)).toBeUndefined();
  });
});
