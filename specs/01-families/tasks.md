# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1–R10): Write the tests for registration | Files: tests/01-families.test.ts | Done when: `npm test` runs them and every new test fails with "Not built yet"
- [x] 2 (R1–R6, R8): Build the field checks (name, CNIC, phone, area, members, income) and the income-per-person decision in `registerFamily` | Files: lib/ration-desk.ts | Done when: tests R1-a to R6-c and R8-a to R8-f pass
- [x] 3 (R7, R10): Build the duplicate-CNIC check and "save nothing on refusal" | Files: lib/ration-desk.ts | Done when: tests R7-a and R10-a pass, and no old test turned red
- [x] 4 (R9): Build `maskCnic` | Files: lib/ration-desk.ts | Done when: tests R9-a and R9-b pass
- [x] 5 (R1–R10): Build the families screen: form, status or error, family list with masked CNIC, save and load in the browser | Files: app/families/page.tsx, app/page.tsx, app/layout.tsx | Done when: registering works by hand, the list shows masked CNIC, data stays after refresh, and wrong inputs show one clear message
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
