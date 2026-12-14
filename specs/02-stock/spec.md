# Spec: Stock

- Feature: 02 Stock
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk knows how much flour, rice, sugar, oil and daal is on the shelf right now. Volunteers add stock when it arrives and the desk warns before an item runs out, so nobody is surprised on distribution day and stock can never go below zero.

## 2. User stories
- As a volunteer, I want to add stock with two fields, so that the shelf count stays right.
- As a volunteer, I want to see all five items with their units, so that I know what is left.
- As a volunteer, I want a clear warning that names every low item, so that we can order more in time.
- As a supervisor, I want the two package sizes on screen, so that I can check what a family will receive.

## 3. Rules
- R11: We keep exactly 5 items: flour (kg), rice (kg), sugar (kg), oil (litres), daal (kg). Stock starts at 0 for every item.
- R12: Volunteers add stock when it arrives. The quantity must be a whole number above 0 — 0, negative numbers and fractions are refused. An item we do not keep is refused. Stock added twice is added together. A refused add changes nothing.
- R13: Every family gets a package based on its size:
  - **Small** (1 to 4 members): flour 10, rice 5, sugar 2, oil 2, daal 2
  - **Large** (5 or more members): flour 20, rice 10, sugar 4, oil 4, daal 4
- R14: The desk shows a warning that names every item that is running low. **Proposed definition (to confirm with the client): an item is running low when less is left than one Large package needs — flour below 20 kg, rice below 10 kg, sugar below 4 kg, oil below 4 litres, daal below 4 kg. Exactly at that level is NOT low, because one large family can still be served.**
- R15: Stock can never go below 0. A refused action leaves stock exactly as it was.

## 4. Acceptance criteria
- R11-a: Given a new desk, when we look at the stock, then all five items are there and all are 0: flour 0, rice 0, sugar 0, oil 0, daal 0.
- R11-b: Given a new desk, when we read an item, then flour, rice, sugar and daal are counted in kg and oil in litres (the item list is exactly these five, no more, no fewer).
- R12-a: Given rice 0, when a volunteer adds 50, then rice is 50.
- R12-b: Given rice 50, when a volunteer adds 20 more, then rice is 70 (adding twice accumulates).
- R12-c: Given rice 50, when a volunteer adds 0, then refused and rice stays 50.
- R12-d: Given rice 50, when a volunteer adds -5, then refused and rice stays 50.
- R12-e: Given rice 50, when a volunteer adds 2.5, then refused and rice stays 50.
- R12-f: Given rice 50, when a volunteer adds 10 of an item we do not keep ("coal"), then refused and rice stays 50.
- R13-a: Given a family of 4 members, when we take its package, then Small: flour 10, rice 5, sugar 2, oil 2, daal 2.
- R13-b: Given a family of 5 members, when we take its package, then Large: flour 20, rice 10, sugar 4, oil 4, daal 4.
- R13-c: Given a family of 1 member, then Small; given a family of 20 members, then Large (both limits of the size range).
- R14-a: Given flour 19 kg, when we check the warning, then flour is named as running low.
- R14-b: Given flour 20 kg (exactly one Large package), when we check the warning, then flour is NOT named (exactly at the low level).
- R14-c: Given every item at or above its low level, when we check the warning, then the warning is empty.
- R14-d: Given flour 19 and oil 1 with the other items high, when we check the warning, then the warning names both flour and oil.
- R15-a: Given a new desk, then no item is ever below 0.
- R15-b: Given rice 50, when a refused add happens (0, -5, 2.5 or an unknown item), then rice stays exactly 50 and every other item is unchanged.

## 5. Edge cases
- Adding stock to an item that is already low: the warning must disappear once the item is back at its level.
- Quantity 1 is the smallest accepted add (whole number above 0).
- An item at stock 0 is always named in the warning (0 is below every low level).
- Oil is in litres but follows exactly the same rules as the kg items.
- After a ration (feature 3) an item can drop below its level: the warning must appear again.

## 6. Not included
- Removing, editing or correcting stock entries
- A history of who added stock and when
- A supervisor-chosen low level per item (if the client wants this, it is a new rule)
- Buying, suppliers, prices or money

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| When exactly is an item "running low"? What about exactly at that level? | PROPOSED (to confirm in the client meeting): below one Large package (flour < 20, rice < 10, sugar < 4, oil < 4, daal < 4). Exactly at the level is not low. |
| Should the warning also say how much to order? | PROPOSED: no — only the names of the low items, as R14 says. |
| Can a volunteer remove stock by mistake? | PROPOSED: no removal in this version; stock is only added. |
| Is there a maximum stock an item can hold? | PROPOSED: no maximum in this version. |

## 8. Change log
- v1 (2026-12-14): first version
