# NOTES

Fill this in as you go. Short bullet points are fine. Keep it true to your commits. Your ranking of the tickets and its changes go in `PLAN.md`, not here.

## Stack and why

- Node 22 + TypeScript, run with `tsx` (no build step) + Express 5 (rejected promises reach the error handler without wrappers).
- PostgreSQL 16. Plain SQL migrations applied by a small runner when the API starts (`schema_migrations` table + advisory lock), so every line can be explained.
- `pg` (node-postgres) with explicit transactions and `SELECT ... FOR UPDATE` in id order. No ORM, so the locking is visible.
- `zod` for request validation.
- Vitest + supertest against the real Postgres in compose: double spends and duplicate retries cannot be tested against mocks.
- Front end: static HTML + vanilla JS served by nginx, which proxies `/api` to the API (same origin, no CORS, no build). Next.js only if time allows.
- Layers (SOLID, kept light): routes (HTTP only) -> services (rules) -> repositories (SQL), wired in one composition root so tests build the app against a test database.

## Assumptions (where a ticket left something open)

- TICKET-2/5: Idempotency-Key scope -> global, one key = one request. Same key with a different method, path or body -> `409`.
- TICKET-2/5: "same result as the first call" -> the stored status and body are replayed, including a `422` or `404`. A `400` (bad input) is not stored, since nothing was reserved.
- TICKET-2/5: two requests with the same key at the same time -> the second waits for the first (unique key, inserted in the same DB transaction as the money movement), then gets its result.
- TICKET-2/5: amount limits -> integer cents, > 0, at most 100,000,000 (1,000,000.00) per request, to stay well inside safe integers.
- TICKET-2: sending to yourself -> `400`. Unknown account -> `404`.
- TICKET-5: names -> 1 to 100 characters after trimming, not unique (two members can share a name). One currency.
- TICKET-3: transaction `id` is the ledger entry id; extra fields (`transfer_id`, `counterparty_account_id`) added. No pagination (120 members, low volume).

## How to run

- Start command:
- API base URL:
- Front-end URL:
- Tests:

## What I asked the AI

- Plan against BRIEF.md and RUBRIC.md: ranking, stack, SOLID layout, Docker + Node, back end first -> kept the ranking and stack; I changed the front end to static HTML that can move to Next.js, asked for TDD, and split the work across agents
- Commit the plan, build a running Node API on Postgres first (TDD), required tickets only, no login -> plan committed; compose, migration runner and a failing health test written first
- Pull Docker images in the background to save time -> done
- One feature branch, never commit or push to master/main -> `feature/wallet-mvp`
- TICKET-6 arrived: plan pivot and impact, no code yet -> TICKET-6 placed after TICKET-2, TICKET-1/4 dropped (see PLAN.md)
- 15 minutes left: finish up to TICKET-2, consider TICKET-6, drop the rest -> scope cut recorded in PLAN.md
- Commit in the cloned exam repo itself on the same feature branch and push -> nested `app/.git` set aside (backup kept outside the repo); work now committed locally on `feature/wallet-mvp` in the parent repo (not pushed)
- FE agent: very simple static front end as ES modules (accounts + create, deposit, transfer; one Idempotency-Key per form submission, reused on retry; button disabled while sending; API error messages shown) -> kept after reading every file

## What I rejected or corrected from the AI

- FE agent's `setMsg` replaced the element's class with `ok`/`err` -> status lines lost their `msg` layout class -> set `msg ok` / `msg err` instead

## How I checked it works

-

## Not done or known to be broken

- API routes not written yet: `src/app.ts` and `src/server.ts` are missing, so the API container exits on start and the health test fails (red step of TDD). No migrations yet, so TICKET-5 and TICKET-2 are not working.
- Front end is written but cannot work until the API exists.
- TICKET-3 (required) dropped for time, so delivery is capped below L4 even if TICKET-5 and TICKET-2 work.
- TICKET-1 and TICKET-4 (optional) dropped.
- The first plan commit was made in a nested `app/` repo; after moving to the parent repo, PLAN.md's earlier version is only in that backup, not in this branch's history.

## TICKET-6 (urgent)

- Received at: about minute 40 (roughly 20 minutes left).
- Where it went in my plan, and what I dropped: 3rd, right after TICKET-2, because it changes the transfer transaction; dropped TICKET-1 and TICKET-4, then TICKET-3 when time ran short.
- What I did: plan only so far. Design: inside the transfer transaction, after locking the sender row, sum the sender's transfers since the start of today in Asia/Manila (`date_trunc('day', now() AT TIME ZONE 'Asia/Manila') AT TIME ZONE 'Asia/Manila'`); if that plus the new amount exceeds 50000, answer `422 {"error":"daily_limit"}`, stored like any other idempotent result. Index on transfers (from_account_id, created_at).

## What I would do next

-
