# Spec: Monthly report

- Feature: 04 Report
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of the month the supervisor must know: how many families were helped, in which areas, how much stock went out, and which eligible families are still waiting. The same numbers must be downloadable as a CSV, so they can be opened in Excel and shared.

## 2. User stories
- As a supervisor, I want one number for the families served in a month, so that I can report it.
- As a supervisor, I want the count for each of the five areas, so that I can see which areas are served well.
- As a supervisor, I want the stock used for each of the five items, so that I can order for next month.
- As a supervisor, I want the eligible families that got nothing, so that we can call them next month.
- As a supervisor, I want to download the report as a CSV file, so that I can open it in Excel and share it.

## 3. Rules
- R22: The report counts the families that got ration in the chosen month only. Rations from other months never count.
- R23: The report shows every one of the five areas, with 0 when nobody there was served in that month.
- R24: The report shows how much of each of the five items was used in that month, 0 when none was used.
- R25: The report lists the eligible families that did NOT get ration in that month, in the order they were registered. Families with status "review" or "not eligible" are not on this list.
- R26: The report can be downloaded as one CSV file containing the same numbers as the screen. **Proposed contents (to confirm with the client): a summary line (month and families served), a table of all 5 areas, a table of all 5 items used, and the not-served families with name and masked CNIC. Proposed file name: ration-report-2026-12.csv.**

## 4. Acceptance criteria
- R22-a: Given 3 rations in December 2026 and 2 rations in November 2026, when the supervisor opens the December report, then families served is 3.
- R22-b: Given a month with no rations at all, when the report is opened, then families served is 0.
- R23-a: Given 2 rations in Orangi and 1 in Lyari in the month, when the report is opened, then the area table shows all five areas: Naya Nazimabad 0, Orangi 2, Korangi 0, Lyari 1, Malir 0.
- R24-a: Given 2 Small packages given in the month, when the report is opened, then stock used is flour 20, rice 10, sugar 4, oil 4, daal 4 (all five items shown).
- R24-b: Given all rations happened in November, when the December report is opened, then every item shows 0.
- R25-a: Given three eligible families registered in order A, B, C and only B was served in the month, then the not-served list is A then C (registration order).
- R25-b: Given every eligible family was served in the month, then the not-served list is empty.
- R25-c: Given a family with status "review" that was not served, then it is NOT on the not-served list (only eligible families are).
- R26-a: Given the December report, when the CSV is built, then it contains the same families-served number, the same five area rows and the same five item rows as the screen.
- R26-b: Given a month with no data, when the CSV is built, then it is still a complete file with zeros, not an empty file.

## 5. Edge cases
- A month with no rations at all: all zeros, an empty not-served list only if every eligible family was served (otherwise the eligible families are listed).
- Month boundaries: a ration on 30 November must not count in December.
- The not-served list keeps registration order, not alphabetical order.
- A family served twice in one month cannot exist (once a month rule), so families served is the same as the number of rations.
- A future month (for example 2027-01) with no data: all zeros, no error.
- The CSV must open in Excel with the same numbers as the screen, even when a name contains a comma.

## 6. Not included
- Charts or graphs
- Sending the report by email or WhatsApp
- Editing the report
- Comparing two months or yearly totals (one month at a time)
- Real CNICs in the file (privacy applies to downloads too)

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What exactly should the CSV contain? | PROPOSED (to confirm in the client meeting): one file with a summary line (month, families served), a table of all 5 areas, a table of all 5 items used, and the not-served families (name + masked CNIC). File name ration-report-2026-12.csv. |
| Should the CSV show full CNICs? | PROPOSED: no — masked, exactly like the screen. |
| Can we compare two months in one report? | PROPOSED: not in this version; one month at a time. |
| What if the month has no rations at all? | PROPOSED: show a complete report with zeros (not an error and not a blank page). |

## 8. Change log
- v1 (2026-12-14): first version
