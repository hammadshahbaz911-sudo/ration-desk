# Tasks: One-page dashboard

- Plan: specs/05-dashboard/plan.md

> Each task takes 30 minutes or less. Tick [x] only when the check passes. This feature is presentation only (spec U6): there are no new business rules, so there are no new unit tests — the 73 existing tests must stay green after every task.

- [x] 1: Build the shared stylesheet (colors, top bar, tabs, cards, forms, buttons, tables, alerts) and put the top bar on it | Files: app/globals.css, app/layout.tsx | Done when: `npm run build` passes and every screen still works by hand
- [x] 2: Build the single-page dashboard with the four tabs | Files: app/page.tsx | Done when: all four sections open from `/`, switch cleanly and share data (U1, U3)
- [x] 3: Move the four sections onto the shared styles (presentation only) | Files: app/families/page.tsx, app/stock/page.tsx, app/distribution/page.tsx, app/report/page.tsx | Done when: logic is untouched (tests stay 73/73) and the four screens look like one app
- [ ] 4 (U1–U5): Hand-check the whole dashboard in the browser | Files: none | Done when: the plan section 6 checklist passes with zero console errors
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
