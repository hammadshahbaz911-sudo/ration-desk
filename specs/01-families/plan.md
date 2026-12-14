# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
All registration rules live in `lib/ration-desk.ts` inside the desk created by `createRationDesk()`. `registerFamily` checks the fields in order (name, CNIC, phone, area, members, income), then the duplicate CNIC, then decides the status from income per person, and only saves when everything passed. `maskCnic` hides the middle of a CNIC. We write one test per acceptance criterion first and watch them fail, then build the functions task by task. The families page loads saved data from the browser, calls the desk and saves after every change; it always displays the masked CNIC.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily`, `getData` — the checks, the status decision and the data |
| tests/01-families.test.ts | new | one test per criterion R1-a … R10-a |
| app/families/page.tsx | new | the register form and the family list |
| app/page.tsx | changed | home page with links to every page |
| app/layout.tsx | changed | the small menu with links to the other pages |

## 3. Data
The desk keeps its own data; `getData()` hands it to the page, which saves it in localStorage and gives it back to `createRationDesk(saved)` next time. Stock and distributions are added by later features.
```
{ families: [
    { name: "Rashid Ali", cnic: "42101-1111111-1", phone: "03001112223",
      area: "Orangi", members: 4, income: 20000, status: "eligible" }
] }
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| maskCnic(cnic) | "42101-1234567-1" | "42101-*******-1" | R9 |
| createRationDesk(saved?) | saved data or nothing | a desk with its own data | R7, R10 |
| registerFamily(input) | name, cnic, phone, area, members, income | `{ ok: true, status }` or `{ ok: false, error }` | R1–R8, R10 |
| getFamily(cnic) | CNIC | the family, or `undefined` | R7, R9 |
| getData() | — | all data, ready to save | R10 |

## 5. Screens
- `/` home page: short title and links to Families, Stock, Distribution, Report (small menu, also in the layout so it shows on every page).
- `/families`: a form with head of family name, CNIC, phone, area (dropdown of the 5 areas), members, monthly income and a Register button. After registering: the status ("eligible", "review" or "not eligible") or one clear error message.
- Below the form: a list of families with name, masked CNIC, area, members and status. The list and the form survive a refresh (data saved in the browser).

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a valid family is registered as eligible | R1-a | tests/01-families.test.ts |
| R1-b empty name is refused | R1-b | tests/01-families.test.ts |
| R2-a CNIC without dashes is refused | R2-a | tests/01-families.test.ts |
| R2-b CNIC with a 2-digit last part is refused | R2-b | tests/01-families.test.ts |
| R2-c valid CNIC is accepted | R2-c | tests/01-families.test.ts |
| R3-a 10-digit phone is refused | R3-a | tests/01-families.test.ts |
| R3-b 12-digit phone is refused | R3-b | tests/01-families.test.ts |
| R3-c 11 digits not starting with 03 is refused | R3-c | tests/01-families.test.ts |
| R3-d 11-digit phone starting with 03 is accepted | R3-d | tests/01-families.test.ts |
| R4-a unknown area is refused | R4-a | tests/01-families.test.ts |
| R4-b each of the five areas is accepted | R4-b | tests/01-families.test.ts |
| R5-a members 1 is accepted | R5-a | tests/01-families.test.ts |
| R5-b members 0 is refused | R5-b | tests/01-families.test.ts |
| R5-c members 20 is accepted | R5-c | tests/01-families.test.ts |
| R5-d members 21 is refused | R5-d | tests/01-families.test.ts |
| R5-e members 2.5 is refused | R5-e | tests/01-families.test.ts |
| R6-a income 20000 is accepted | R6-a | tests/01-families.test.ts |
| R6-b negative income is refused | R6-b | tests/01-families.test.ts |
| R6-c income 20000.5 is refused | R6-c | tests/01-families.test.ts |
| R7-a second registration of the same CNIC changes nothing | R7-a | tests/01-families.test.ts |
| R8-a exactly 8000 each is eligible | R8-a | tests/01-families.test.ts |
| R8-b just below 8000 each is eligible | R8-b | tests/01-families.test.ts |
| R8-c just above 8000 each is review | R8-c | tests/01-families.test.ts |
| R8-d exactly 12000 each is review | R8-d | tests/01-families.test.ts |
| R8-e just above 12000 each is not eligible | R8-e | tests/01-families.test.ts |
| R8-f family of 5 at 8000 each is eligible | R8-f | tests/01-families.test.ts |
| R9-a CNIC is masked in the middle | R9-a | tests/01-families.test.ts |
| R9-b a stored family shows a masked CNIC | R9-b | tests/01-families.test.ts |
| R10-a a refused registration saves nothing | R10-a | tests/01-families.test.ts |

## 7. Risks
- Income per person can be fractional (24001 ÷ 3 = 8000.33), so floating point could flip a limit. Decide the status with whole-number comparison (`income ≤ 8000 × members`) and test exactly at 8000 and 12000.
- Reading localStorage during the first render causes a hydration error: read it in an effect after mount (see the "Stuck?" page).
- The brief says "not eligible" but the contract uses `not_eligible`: keep the contract value in data and show friendly words on screen.
- Spaces in a typed CNIC: implement exactly what section 7 of the spec says, and test it.
