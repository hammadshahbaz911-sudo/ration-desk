# Spec: One-page dashboard

- Feature: 05 Dashboard
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The volunteer works at one desk on one screen: Families, Stock, Distribution and Report become four sections of a single web page, so nobody has to chase links around the site. The page must look like a clean, modern desk app (consistent fonts, colors, tables and buttons) instead of four plain forms — and every action must keep working exactly as it does today.

## 2. User stories
- As a volunteer, I want all four jobs on one page, so that I never lose my place while serving a family.
- As a supervisor, I want the page to look tidy and trustworthy, so that new volunteers can be trained on it quickly.
- As a volunteer, I want the same actions, checks and messages as before, so that nothing I learned changes.
- As a user, I want my work to stay when I move between sections, so that nothing is lost or done twice.

## 3. Rules
- No new business rules: this feature changes presentation only. Every check, calculation and message stays exactly as it is.
- U1: The home page shows four sections — Families, Stock, Distribution, Report — one visible at a time with clear, obvious switching.
- U2: All four jobs work from the single page: register a family, add stock, give a ration with its slip number, download the monthly CSV — with the same messages as today.
- U3: Work done in one section is visible in the others after switching: one shared store, no lost data, no duplicated families or rations.
- U4: The four separate addresses (/families, /stock, /distribution, /report) keep working as they do now.
- U5: The whole page looks consistent — same fonts, colors, tables, buttons and spacing in all four sections; readable on a small laptop screen; zero errors in the browser console.
- U6: The automated tests still pass and the build still succeeds (this feature adds no business code, so no new unit tests: the criteria above are checked by hand).

## 4. Acceptance criteria
Hand-checked in the browser (see U1–U6 above): switching between all four sections; registering a family; adding stock and seeing the low-stock warning; giving a ration end to end down to the slip; downloading the CSV; data appearing across sections; the four old addresses still opening; a refresh; and no console errors.

## 5. Edge cases
- Switching sections many times must not duplicate anything (each switch re-reads the one saved store).
- A section with no data yet shows its empty state, not an error.
- Refreshing the single page returns to the first section (Families); saved data is untouched.
- The browser back/forward buttons must not trap the user.

## 6. Not included
- Changing any business rule, check or message
- Removing the four separate addresses
- Charts, animations that delay work, or anything paid
- New packages or libraries

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| How are the four sections shown? | PROPOSED: as tabs (clear pill-style buttons) on one page, one section visible at a time — forms side by side would be too crowded. |
| What happens on refresh? | PROPOSED: back to the first section; the saved data is untouched. |
| How much styling? | PROPOSED: soft modern look — rounded cards, one friendly color scheme, readable tables — built only with plain CSS, no new packages. |

## 8. Change log
- v1 (2026-12-15): first version
