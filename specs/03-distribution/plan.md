# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
`distribute(cnic, date)` in `lib/ration-desk.ts` does the four checks in the agreed order (not registered → not eligible → already this month → not enough stock). Every refusal returns before anything is touched. The success path takes the package for the family size, subtracts it from stock, records the ration and increments the slip counter, then returns `{ ok, slip, package }`. "Once a month" compares the month part (`"2026-12"`) of the ration's date against the months the family already has. Tests first, then build. The page saves after every action so stock, warning and slips survive a refresh.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `distribute` and the data it keeps (rations list, slip counter) |
| tests/03-distribution.test.ts | new | one test per criterion R16-a … R21-c |
| app/distribution/page.tsx | new | CNIC box, date, Give ration button, slip or refusal, stock table with low warning |

## 3. Data
The desk's saved data grows by a ration list and a slip counter (same object as features 1 and 2, saved in localStorage):
```
{ families: [ ... ],
  stock: { flour: 90, rice: 55, sugar: 28, oil: 28, daal: 28 },
  slipCounter: 1,
  rations: [
    { cnic: "42101-1111111-1", date: "2026-12-14", slip: "SL-0001",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } }
  ] }
```
The rations list is what the monthly report (feature 4) reads.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| distribute(cnic, date) | CNIC and date like "2026-12-14" | `{ ok: true, slip: "SL-0001", package: {...} }` or `{ ok: false, error }` | R16–R21 |
| getFamily(cnic) | CNIC | the family or `undefined` (used for the checks) | R16, R17 |
| getStock() / getLowStockItems() | — | current stock / low items shown after each ration | R19, R20 |
| package for members (feature 2 table) | family size | the 5 amounts | R13, R19 |

## 5. Screens
- `/distribution`: a CNIC box, a date field (today by default) and a Give ration button.
- On success, a slip: slip number, family name, masked CNIC, area, date, package size (Small or Large) and the 5 amounts.
- On refusal, the reason in simple words: not registered, not eligible, already received this month, not enough stock.
- The stock table and the low-stock warning update after each ration.
- The page saves after every give, so a refresh keeps stock and slips.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a a review family is refused and nothing changes | R16-a | tests/03-distribution.test.ts |
| R16-b a not-eligible family is refused | R16-b | tests/03-distribution.test.ts |
| R16-c an eligible family with stock is accepted | R16-c | tests/03-distribution.test.ts |
| R16-d status is checked before stock | R16-d | tests/03-distribution.test.ts |
| R17-a an unregistered CNIC is refused | R17-a | tests/03-distribution.test.ts |
| R18-a second ration in the same month is refused | R18-a | tests/03-distribution.test.ts |
| R18-b ration on 30 Nov then 1 Dec is allowed | R18-b | tests/03-distribution.test.ts |
| R18-c an earlier date in the same month is refused | R18-c | tests/03-distribution.test.ts |
| R19-a stock exactly enough is accepted | R19-a | tests/03-distribution.test.ts |
| R19-b one kg short is refused and stock is unchanged | R19-b | tests/03-distribution.test.ts |
| R19-c a family of 5 gets the Large package | R19-c | tests/03-distribution.test.ts |
| R20-a stock is reduced by exactly the package | R20-a | tests/03-distribution.test.ts |
| R21-a the first ration gets slip SL-0001 | R21-a | tests/03-distribution.test.ts |
| R21-b refusals do not use slip numbers | R21-b | tests/03-distribution.test.ts |
| R21-c a refused ration produces no slip | R21-c | tests/03-distribution.test.ts |

## 7. Risks
- Month boundaries (30 Nov → 1 Dec, 31 Dec → 1 Jan): test both, this is where date bugs live.
- A refusal must change nothing: assert stock, slip counter and ration list after every refusal.
- The check order hides the real problem: R16-d pins the order down.
- The date defaults to today: read "today" only after the page mounts, or the browser reports a hydration mismatch.
- The slip format is still a client answer (spec section 7): if it changes, only the slip builder and the R21 tests change.
