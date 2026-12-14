# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R11–R15): Write the tests for stock | Files: tests/02-stock.test.ts | Done when: `npm test` runs them and every new test fails with "Not built yet"
- [ ] 2 (R11, R12, R15): Build `getStock` and `addStock` (whole number above 0, known item only, never below 0) | Files: lib/ration-desk.ts | Done when: tests R11-a, R11-b, R12-a to R12-f and R15-a, R15-b pass
- [ ] 3 (R13, R14): Build the package table (Small and Large) and `getLowStockItems` | Files: lib/ration-desk.ts | Done when: tests R13-a to R13-c and R14-a to R14-d pass, and no old test turned red
- [ ] 4 (R11–R15): Build the stock screen: add form, item table with units, low warning, package table, save and load in the browser | Files: app/stock/page.tsx | Done when: adding stock works by hand, the warning shows and hides at the right level, and data stays after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
