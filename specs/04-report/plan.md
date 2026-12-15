# Plan: Monthly report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
`getMonthlyReport(month)` in `lib/ration-desk.ts` reads the ration records kept by feature 3 and the families kept by feature 1, keeps only the rations whose date is in the given month (`"2026-12"`), and counts: families served, per area (always all five), stock used from the recorded packages (always all five items), and the eligible families not served (registration order). A separate pure function `buildCsv(report, month)` turns a report into the CSV text, so a test can check it without a browser. Tests first, then build. The report page has a month picker, the tables, the not-served list and a Download button.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `getMonthlyReport` and `buildCsv` (new helper, added to AGENTS.md section 10 at the same time; contract functions stay untouched) |
| tests/04-report.test.ts | new | one test per criterion R22-a … R26-b |
| app/report/page.tsx | new | month picker, summary, area table, stock table, not-served list, Download CSV button |

## 3. Data
No new saved data: the report is calculated from what features 1 and 3 already keep.
```
{ families: [ { ..., status: "eligible" }, ... ],
  stock: { ... },
  slipCounter: 2,
  rations: [ { cnic, date: "2026-12-14", slip: "SL-0001", package: {...} }, ... ] }
```
Report result (shape from the contract):
```
{ familiesServed: 3,
  byArea: { "Naya Nazimabad": 0, "Orangi": 2, "Korangi": 0, "Lyari": 1, "Malir": 0 },
  stockUsed: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
  notServed: ["42101-1111111-1", "42101-3333333-3"] }
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getMonthlyReport(month) | month like "2026-12" | familiesServed, byArea, stockUsed, notServed | R22–R25 |
| buildCsv(report, month, families) (new helper) | report + month + the families, so the not-served rows can show a name | the CSV text | R26 |
| distribute / getFamily (features 1 and 3) | — | the records the report reads | R22, R25 |

## 5. Screens
- `/report`: a month picker (defaults to the current month).
- Families served (one big number), a table by area with all 5 areas (even 0), a table of stock used with all 5 items.
- The list of eligible families not served this month: name and masked CNIC, in registration order.
- A Download CSV button that saves one file with the same numbers; it opens in Excel.
- The page loads its data from the browser like the other pages.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a only the chosen month is counted | R22-a | tests/04-report.test.ts |
| R22-b a month with no rations shows 0 | R22-b | tests/04-report.test.ts |
| R23-a all five areas appear, even 0 | R23-a | tests/04-report.test.ts |
| R24-a stock used equals the packages given | R24-a | tests/04-report.test.ts |
| R24-b other months' rations do not count | R24-b | tests/04-report.test.ts |
| R25-a not-served is in registration order | R25-a | tests/04-report.test.ts |
| R25-b all served means an empty list | R25-b | tests/04-report.test.ts |
| R25-c review families are not on the list | R25-c | tests/04-report.test.ts |
| R26-a the CSV carries the same numbers as the report | R26-a | tests/04-report.test.ts |
| R26-b an empty month still produces a complete CSV | R26-b | tests/04-report.test.ts |

## 7. Risks
- Month slicing on dates: a ration on 2026-11-30 must land in November, not December. Test a month-end date.
- CSV commas inside names break Excel columns: wrap text fields in quotes and test a name with a comma.
- The not-served list must stay in registration order — do not sort it.
- The CSV contents are still a client answer (spec section 7): if the client changes them, only `buildCsv` and the R26 tests change.
- The month picker and download run in the browser: build the file from the CSV text at click time, not during the first render.
