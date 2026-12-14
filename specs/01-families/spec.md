# Spec: Families

- Feature: 01 Families
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk registers every family that asks for ration exactly once, with the details a volunteer writes on paper today. The desk then decides by itself whether the family is eligible, so volunteers do not argue about income at the counter, bad data never enters the register, and nobody's private CNIC is visible on screen.

## 2. User stories
- As a volunteer, I want to register a family with a short form, so that the family is in the system for the months ahead.
- As a volunteer, I want the desk to say "eligible", "review" or "not eligible" straight away, so that I know what to do next.
- As a supervisor, I want "review" cases kept apart, so that I can check them myself before any ration is given.
- As a volunteer, I want wrong details refused with one clear message and nothing saved, so that the register stays clean.
- As a volunteer, I want every CNIC shown masked, so that private numbers are never visible on screen.

## 3. Rules
- R1: Every family needs the name of the head of the family. An empty name is refused.
- R2: CNIC must look like 42101-1234567-1: five digits, dash, seven digits, dash, one digit. Nothing else is accepted.
- R3: Phone must be exactly 11 digits and start with 03, like 03001234567.
- R4: Area must be one of five: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members must be a whole number from 1 to 20, both included. Fractions (2.5), 0 and 21 are refused.
- R6: Monthly income of the whole family must be a whole number of rupees. Negative income is refused.
- R7: The same CNIC cannot be registered twice. The second attempt is refused and the first family stays exactly as it was.
- R8: We decide by income per person (monthly income divided by members):
  - up to and including Rs 8,000 per person: **eligible**
  - more than Rs 8,000 and up to and including Rs 12,000: **review** (a supervisor must check; no ration yet)
  - more than Rs 12,000: **not eligible**
- R9: The full CNIC is never shown. It is always shown like 42101-\*\*\*\*\*\*\*-1.
- R10: If something is wrong, save nothing and show one clear message.

## 4. Acceptance criteria
- R1-a: Given a form with name "Rashid Ali", CNIC "42101-1111111-1", phone "03001112223", area "Orangi", members 4, income 20000, when the volunteer registers, then it is accepted with status "eligible" (20,000 ÷ 4 = 5,000 per person).
- R1-b: Given the name is empty (" "), when the volunteer registers, then it is refused with a message about the name and nothing is saved.
- R2-a: Given CNIC "4210111111111" (no dashes), when registered, then refused and nothing is saved.
- R2-b: Given CNIC "42101-1111111-11" (last part is two digits), when registered, then refused and nothing is saved.
- R2-c: Given CNIC "42101-1111111-1", when registered with all other fields valid, then accepted.
- R3-a: Given phone "0300123456" (10 digits), when registered, then refused (just below the limit).
- R3-b: Given phone "030012345678" (12 digits), when registered, then refused (just above the limit).
- R3-c: Given phone "40012345678" (11 digits but not starting with 03), when registered, then refused.
- R3-d: Given phone "03001234567" (11 digits, starts with 03), when registered with all other fields valid, then accepted (at the limit).
- R4-a: Given area "Sukkur" (not one of the five), when registered, then refused and nothing is saved.
- R4-b: Given each of the five areas in turn (Naya Nazimabad, Orangi, Korangi, Lyari, Malir), when registered with all other fields valid, then accepted.
- R5-a: Given members 1, when registered with all other fields valid, then accepted (at the low limit).
- R5-b: Given members 0, when registered, then refused (just below the limit).
- R5-c: Given members 20, when registered with all other fields valid, then accepted (at the high limit).
- R5-d: Given members 21, when registered, then refused (just above the limit).
- R5-e: Given members 2.5, when registered, then refused (not a whole number).
- R6-a: Given income 20000, when registered with all other fields valid, then accepted.
- R6-b: Given income -500, when registered, then refused.
- R6-c: Given income 20000.5, when registered, then refused (not a whole number).
- R7-a: Given CNIC "42101-1111111-1" is already registered with name "Rashid Ali", when the same CNIC is registered again with name "Imran Saab", then refused and the saved family still has name "Rashid Ali".
- R8-a: Given a family of 4 with income 32000 (exactly Rs 8,000 each), when registered, then status "eligible" (exactly at the limit).
- R8-b: Given a family of 4 with income 31999 (Rs 7,999.75 each), when registered, then status "eligible" (just below the limit).
- R8-c: Given a family of 4 with income 32001 (Rs 8,000.25 each), when registered, then status "review" (just above the limit).
- R8-d: Given a family of 4 with income 48000 (exactly Rs 12,000 each), when registered, then status "review" (at the top of the review band).
- R8-e: Given a family of 4 with income 48001 (Rs 12,000.25 each), when registered, then status "not eligible" (just above the review band).
- R8-f: Given a family of 5 with income 40000 (exactly Rs 8,000 each), when registered, then status "eligible".
- R9-a: Given CNIC "42101-1234567-1", when it is masked, then the result is "42101-*******-1".
- R9-b: Given a registered family, when it is shown in the family list, then its CNIC appears masked as "42101-*******-1", never in full.
- R10-a: Given a form with phone "12345", when the volunteer presses Register, then one clear message is shown, no family is saved and the register stays empty.

## 5. Edge cases
- Two different families with the same phone number: allowed. Only the CNIC must be unique.
- CNIC typed with spaces ("42101 1111111 1"): refused (see section 7 for the proposed handling of spaces at the edges).
- A name with only spaces: refused exactly like an empty name.
- A family of 20 members with income 160000: exactly Rs 8,000 each → eligible.
- Income 24001 for a family of 3: Rs 8,000.33 per person → review (just above Rs 8,000).
- Registering the same CNIC twice with different details: the second attempt changes nothing.

## 6. Not included
- Editing or deleting families
- Letting a supervisor approve a "review" family (a later version)
- SMS or WhatsApp messages
- Printing

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| R6: Is income 0 allowed, for a family with no income at all? | PROPOSED (to confirm in the client meeting): yes, income 0 is a whole number, so 0 per person → eligible. |
| R2: A CNIC typed with spaces — trim them or refuse? | PROPOSED: trim spaces at the start and end first, then the format must be exact. Spaces inside the number → refused. |
| Can two families have the same phone number? | PROPOSED: yes. Only the CNIC must be unique. |
| What happens to a family with status "review"? Who makes it eligible? | PROPOSED: a review family gets no ration (see R16 in the distribution feature). A supervisor approves it in a later version; this version only marks it for checking. |
| R5 and R6: what about members 2.5 or income 20000.5? | PROPOSED: refused. Both must be whole numbers. |

## 8. Change log
- v1 (2026-12-14): first version
