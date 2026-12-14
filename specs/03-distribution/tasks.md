# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R16–R21): Write the tests for giving ration | Files: tests/03-distribution.test.ts | Done when: `npm test` runs them and every new test fails with "Not built yet"
- [ ] 2 (R16, R17, R18): Build `distribute` refusals and the check order (not registered → not eligible → already this month) | Files: lib/ration-desk.ts | Done when: tests R16-a to R16-d, R17-a and R18-a to R18-c pass
- [ ] 3 (R19, R20, R21): Build the success path: package for the size, stock reduction, ration record and slip number | Files: lib/ration-desk.ts | Done when: tests R19-a to R19-c, R20-a and R21-a to R21-c pass, and no old test turned red
- [ ] 4 (R16–R21): Build the distribution screen: CNIC box, date with today as default, Give ration button, slip or clear refusal, stock table and low warning that update, save and load in the browser | Files: app/distribution/page.tsx | Done when: a full ration works by hand from typing a CNIC to the slip, refusals show the reason, and data stays after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
