# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Add stock handling to the desk in `lib/ration-desk.ts`: a stock record that starts at 0 for the five items, `addStock` with its whole-number-above-0 check, and `getLowStockItems` comparing stock against one Low level per item. The package table (Small and Large) is a constant in `lib/` so the stock screen and `distribute()` (feature 3) use exactly the same numbers. Tests first, then build. The stock page saves and loads through `getData()` / `createRationDesk(saved)`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `addStock`, `getStock`, `getLowStockItems`, the package table and the low levels |
| tests/02-stock.test.ts | new | one test per criterion R11-a … R15-b |
| app/stock/page.tsx | new | add-stock form, item table, low warning, package table |

## 3. Data
Stock lives inside the desk's saved data (the same object as feature 1, saved in localStorage by the page):
```
{ families: [ ... ],
  stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 } }
```
Fixed settings (not saved, they come from the rules):
```
LOW_STOCK = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }   // one Large package, pending client answer
PACKAGES  = { small: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
              large: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 } }
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| addStock(item, quantity) | "rice", 50 | `{ ok: true }` or `{ ok: false, error }` | R12, R15 |
| getStock() | — | `{ flour, rice, sugar, oil, daal }` (never below 0) | R11, R15 |
| getLowStockItems() | — | list of items below their low level, for example `["flour", "oil"]` | R14 |
| PACKAGES / package for members (new exported table + helper) | family size 1–20 | the 5 amounts of Small or Large | R13 |

## 5. Screens
- `/stock`: a form with item (dropdown of the 5 items) and quantity, and an Add stock button.
- A table with the current amount and unit of each item (kg for flour, rice, sugar, daal; litres for oil).
- A clear warning line naming every item that is running low; the warning disappears when the item is back at its level.
- The two packages (Small and Large) shown for the volunteer.
- The page saves after every add, so a refresh keeps the numbers.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a new desk starts with all five items at 0 | R11-a | tests/02-stock.test.ts |
| R11-b the item list is exactly the five items with their units | R11-b | tests/02-stock.test.ts |
| R12-a adding 50 rice sets rice to 50 | R12-a | tests/02-stock.test.ts |
| R12-b adding twice accumulates (50 + 20 = 70) | R12-b | tests/02-stock.test.ts |
| R12-c adding 0 is refused | R12-c | tests/02-stock.test.ts |
| R12-d adding -5 is refused | R12-d | tests/02-stock.test.ts |
| R12-e adding 2.5 is refused | R12-e | tests/02-stock.test.ts |
| R12-f adding an unknown item is refused | R12-f | tests/02-stock.test.ts |
| R13-a family of 4 gets the Small package | R13-a | tests/02-stock.test.ts |
| R13-b family of 5 gets the Large package | R13-b | tests/02-stock.test.ts |
| R13-c family of 1 is Small and family of 20 is Large | R13-c | tests/02-stock.test.ts |
| R14-a flour 19 is named as low | R14-a | tests/02-stock.test.ts |
| R14-b flour exactly 20 is not low | R14-b | tests/02-stock.test.ts |
| R14-c nothing low means an empty warning | R14-c | tests/02-stock.test.ts |
| R14-d two low items are both named | R14-d | tests/02-stock.test.ts |
| R15-a stock is never below 0 | R15-a | tests/02-stock.test.ts |
| R15-b a refused add changes nothing | R15-b | tests/02-stock.test.ts |

## 7. Risks
- The low level is a boundary: exactly 20 flour must not be low. R14-b tests that line directly.
- The low level is still a client answer (section 7 of the spec): if the client changes it, only `LOW_STOCK` and the R14 tests change — nothing else.
- Two sources for the package numbers (screen and distribution) would drift apart: use one table in `lib/` for both.
- The warning must be recomputed after every action, never stored, or it goes stale after a ration.
