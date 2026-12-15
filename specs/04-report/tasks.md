# Tasks: Monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R22–R26): Write the tests for the monthly report | Files: tests/04-report.test.ts | Done when: `npm test` runs them and every new test fails with "Not built yet"
- [x] 2 (R22, R23): Build `getMonthlyReport`: count the rations of the chosen month and the per-area table with all five areas | Files: lib/ration-desk.ts | Done when: tests R22-a, R22-b and R23-a pass
- [x] 3 (R24, R25): Finish `getMonthlyReport`: stock used from the recorded packages and the not-served eligible families in registration order | Files: lib/ration-desk.ts | Done when: tests R24-a, R24-b and R25-a to R25-c pass, and no old test turned red
- [x] 4 (R26): Build `buildCsv` so the CSV carries the same numbers as the report, complete even for an empty month | Files: lib/ration-desk.ts | Done when: tests R26-a and R26-b pass
- [ ] 5 (R22–R26): Build the report screen: month picker, summary number, area table, stock table, not-served list with masked CNIC, Download CSV button, save and load in the browser | Files: app/report/page.tsx | Done when: the report works by hand for a month with and without rations, the CSV opens in Excel with the same numbers, and data stays after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
