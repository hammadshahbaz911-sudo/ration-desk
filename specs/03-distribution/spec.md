# Spec: Distribution day

- Feature: 03 Distribution
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
On distribution day the volunteer types a CNIC, and the desk hands out the right package exactly once a month, reduces stock and gives a slip number as proof. Every refusal says why, in simple words, and changes nothing — so no family takes ration twice and the shelf count stays true.

## 2. User stories
- As a volunteer, I want to give ration by typing a CNIC, so that each family is served in seconds.
- As a volunteer, I want a clear reason when the desk says no, so that I can explain it to the family at the counter.
- As a volunteer, I want a slip number for every ration, so that the family has proof and we can count rations later.
- As a supervisor, I want double ration to be impossible, so that the desk stays fair.

## 3. Rules
- R16: Only families with status **eligible** get ration. "Review" and "not eligible" families are refused with a clear message (review means a supervisor must check first; no ration yet).
- R17: A CNIC that is not registered is refused with a clear message.
- R18: A family gets ration only once a month. **Proposed meaning (to confirm with the client): once per calendar month, counted from the date of the ration — a ration on 31 December and another on 1 January are different months, so both are allowed.**
- R19: The family gets the package for its size (Small 1–4 members, Large 5 or more). If any item of the package is not enough in stock, the whole ration is refused and nothing changes.
- R20: A successful ration reduces stock by exactly the package amounts.
- R21: Every successful ration gets a slip number. **Proposed format (to confirm with the client): sequential per desk — "SL-0001", "SL-0002", and so on. A refused attempt uses no number.**
- **Proposed check order (to confirm with the client): when several things are wrong, the desk checks in this order and reports the first problem: (1) CNIC not registered, (2) status not eligible, (3) already had ration this month, (4) not enough stock.**

## 4. Acceptance criteria
- R16-a: Given a family with status "review" and full stock, when the volunteer gives ration, then it is refused with a clear message, stock is unchanged and no slip is used.
- R16-b: Given a family with status "not eligible", when the volunteer gives ration, then it is refused and nothing changes.
- R16-c: Given a family with status "eligible" and enough stock, when the volunteer gives ration, then it is accepted.
- R16-d: Given a "review" family whose stock is also short, when the volunteer gives ration, then the message is about the status, not about stock (the status check comes first).
- R17-a: Given CNIC "42101-9999999-9" that is not in the register, when the volunteer gives ration, then it is refused as not registered and nothing changes.
- R18-a: Given a family served on 2026-12-10, when the volunteer tries again on 2026-12-20, then refused (same month).
- R18-b: Given a family served on 2026-11-30, when the volunteer serves it on 2026-12-01, then accepted (new month).
- R18-c: Given a family served on 2026-12-20, when the volunteer tries with date 2026-12-05, then refused (once a month does not depend on the order of the dates).
- R19-a: Given a family of 4 (Small) and stock exactly flour 10, rice 5, sugar 2, oil 2, daal 2, when the volunteer gives ration, then accepted (stock was exactly enough).
- R19-b: Given the same family with stock flour 9 (one kg short), when the volunteer gives ration, then refused and every stock amount stays exactly as it was.
- R19-c: Given a family of 5 with enough stock, when the volunteer gives ration, then the Large package is handed out: flour 20, rice 10, sugar 4, oil 4, daal 4.
- R20-a: Given stock flour 100, rice 60, sugar 30, oil 30, daal 30 and a family of 4, when the volunteer gives ration, then stock becomes flour 90, rice 55, sugar 28, oil 28, daal 28.
- R21-a: Given a desk that has given no ration yet, when the first ration succeeds, then the slip is "SL-0001" (proposed format).
- R21-b: Given slips SL-0001 and SL-0002 are used, when three refused attempts happen and then a ration succeeds, then the new slip is "SL-0003" (refusals use no number).
- R21-c: Given a refused ration, then no slip number is produced at all.

## 5. Edge cases
- Family of exactly 4 → Small; exactly 5 → Large (the package boundary).
- Stock exactly enough → accepted; one kilo less → refused, nothing changes.
- Ration on 31 December, then again on 1 January → both allowed (two different months).
- A family registered this month that was served last month → allowed (its first ration this month).
- A date in another format (for example "14-12-2026") → refused with a clear message (proposed).
- An unknown CNIC that still looks well-formed (right shape, not in the register) → refused as not registered.
- Every refusal: stock, slip number and the family record stay exactly as they were.

## 6. Not included
- Printing the slip
- Partial packages or swapping items inside a package
- Giving ration to a "review" family with a supervisor's approval (a later version)
- Editing or deleting a ration that was given
- SMS or WhatsApp messages

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What does "once a month" mean exactly — is 31 December then 1 January allowed? | PROPOSED (to confirm in the client meeting): once per calendar month by the ration's date. 31 Dec and 1 Jan are different months → both allowed. |
| Which check comes first if several are wrong? | PROPOSED: not registered → not eligible → already this month → not enough stock. The message shows the first problem found. |
| What does a slip number look like? Does a refused try use a number? | PROPOSED: sequential per desk, "SL-0001", "SL-0002", … Refused attempts use no number. |
| Can the volunteer change the date, or is it always today? | PROPOSED: the date defaults to today but can be changed (for example to enter yesterday's rations). An invalid date format is refused. |
| What happens when a family has moved to another area? | Not in this version — families cannot be edited (see "Not included"). |

## 8. Change log
- v1 (2026-12-14): first version
