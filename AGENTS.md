# AGENTS.md: rules for AI in this project

## 1. About the project
A web app for a welfare desk in Karachi. Volunteers register families, keep track of stock and hand out free monthly ration; a supervisor checks difficult cases. Today they use a paper register and WhatsApp, which lets families take ration twice and hides how many families were helped.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/` — pages only, one folder per screen (for example `app/families/` for `/families`). No business rules here.
- `lib/ration-desk.ts` — business rules only: checks, calculations, data. No React, no localStorage, no database code.
- `tests/` — automated tests, one file per feature (for example `tests/01-families.test.ts`).
- `specs/` — one folder per feature with `spec.md`, `plan.md` and `tasks.md`.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Read the feature's spec, plan and tasks first. Do one task, then stop and report.
- Fixed order: spec, plan and tasks are committed, then tests, then code. No feature code before its spec, plan and tasks are committed.
- One feature at a time. Start the next feature only after the last one is merged.
- If a rule, answer or detail is missing, ask. Never guess what the client meant.
- When a rule changes, change the spec first, then the tests, then the code.
- Run `npm test` after every task. Run `npm run build` before opening a pull request.

## 5. Code rules
- Business rules live only in `lib/ration-desk.ts`. Pages in `app/` only render and call those rules.
- Keep every function name, input and output from section 10. Build the insides only.
- Every function returns a result object. Nothing in `lib/` prints or shows anything on screen.
- Each desk keeps its own data. No global variables.
- Small functions with clear names. Simple code over clever code.
- No new libraries or packages without asking first.

## 6. Testing rules
- Every acceptance criterion has a test whose name starts with its ID, for example `R8-a: ...`.
- Write tests before code. A new test must fail first; a test that passes before the code exists checks nothing.
- Never delete a test, never add `.skip` or `.only`, and never change an expected answer just to make a test pass.
- If a test looks wrong, fix the spec first and explain the change in the pull request.
- Old tests must stay green while new tasks are built.

## 7. Git rules
- Never commit to `main`. One branch per feature (for example `feature/01-families`).
- Commit after every task with a short message that says what changed.
- Everything joins `main` only through a pull request.
- Pull the latest `main` before starting a branch, and keep `main` green.
- Read the "Files changed" tab before merging, and be able to explain every line.

## 8. Safety and data
- Made-up data only. Never use a real CNIC, phone number or name.
- Never show a full CNIC on screen; always show it masked.
- No secrets on GitHub. Secrets go in `.env.local` only, and `.env.local` is never committed.
- Ask before installing a package or deleting a file.
- Nothing paid: free plans only, no credit card anywhere.

## 9. A task is done when
- `npm test` and `npm run build` pass, the task is ticked in `tasks.md`, and the change is committed.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- Added by feature 4: `buildCsv(report, month, families)` — turns a monthly report into the CSV text (R26); `families` is only used for the not-served names.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
