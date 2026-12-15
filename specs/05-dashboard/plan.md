# Plan: One-page dashboard

- Spec: specs/05-dashboard/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
The four existing screens keep every check, message and storage write exactly as they are — they become *sections*. The home page turns into a client dashboard: a header with four tab buttons, rendering only the active section. A section mounts fresh every time you switch to it, so it re-reads the one saved store — work always appears across sections and nothing is duplicated. One shared stylesheet (design tokens + component classes) replaces the inline styles in the top bar and all four sections, so the whole thing looks like a single app. No new packages, no business code touched, no change to `lib/ration-desk.ts`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| app/globals.css | changed | the whole look: colors, fonts, top bar, tabs, cards, forms, buttons, tables, alerts |
| app/layout.tsx | changed | top bar with the brand and the four direct links, using the shared classes |
| app/page.tsx | changed | the single-page dashboard: header, four tabs, the active section below |
| app/families/page.tsx, app/stock/page.tsx, app/distribution/page.tsx, app/report/page.tsx | changed | presentation only: inline styles → shared classes; logic untouched |
| specs/05-dashboard/ | new | this spec, plan and tasks |

## 3. Data
No change: one browser key `ration-desk-data`, read by every section exactly as today.

## 4. Functions
No change in `lib/ration-desk.ts` — section 10 stays exactly as it is. The dashboard imports the four existing screen components and shows one at a time.

## 5. Screens
- `/` = header (brand + one-line purpose) + tab bar [Families · Stock · Distribution · Report] + the active section.
- The four old addresses keep rendering the same sections full-page, restyled by the same stylesheet.

## 6. Test plan (hand checks — presentation only, so no new unit tests; the 73 must stay green)
| Check | Criterion |
|---|---|
| All four tabs open the right section and switching is obvious | U1 |
| Register a family, add stock, give a ration down to the slip, download the CSV — all from `/` | U2 |
| Work done in one section shows in the others after switching (no loss, no duplicates) | U3 |
| `/families`, `/stock`, `/distribution`, `/report` still work alone | U4 |
| Same fonts/colors/tables/buttons everywhere, readable on a small screen, zero console errors | U5 |
| `npm test` 73/73 and `npm run build` | U6 |

## 7. Risks
- Two sections holding two desk instances at once would drift apart → only the active section is rendered, remounted (fresh load) on every switch.
- Restyling must not change behaviour → touch only `className`/`style`; run the full test suite and build after every task.
- Wide tables on small screens → a scrollable table wrapper and a sane container width.
