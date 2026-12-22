# PLAN

## Ranking (first to last)
1. TICKET-5 : foundation. Every other ticket needs accounts, deposits and balances, it affects all 120 members, and its deposit endpoint brings in the Idempotency-Key layer that TICKET-2 reuses. Docker, migrations and the first front-end panel are built in this slice.
2. TICKET-2 : the main reason members asked for wallets, and the riskiest part: the balance must never go below zero under concurrent requests, and a retry with the same Idempotency-Key must not move money twice. Covered by concurrency tests against real Postgres.
3. TICKET-6 : urgent. Every member's whole balance is at risk until it is in. It lives inside TICKET-2's transfer transaction (today's outgoing total for the sender, Asia/Manila day, checked while the sender row is locked), so it comes straight after 2 and cannot start before it.
4. TICKET-3 : required, and behind most support calls. Still needed for full delivery; small (one query over the ledger), so the API agent builds it right after 6.
5. TICKET-1 : optional, dropped (see below).
6. TICKET-4 : optional, dropped (see below).

## Approach
- Each ticket end to end before the next: migration -> API -> test -> front-end panel -> commit, tag `ok-ticket-N`.
- Back end first inside each ticket; the front end stays minimal (no styling work).

## If time runs out, I drop
- TICKET-4 : lowest impact and has a workaround (history page).
- TICKET-1 : dropped too, to make room for TICKET-6. Support keeps the manual process a little longer; 2 or 3 requests a week is less harm than stolen phones emptying wallets.
- If TICKET-6 runs late, TICKET-3 still ships: it is required for full delivery.

## Changes
- minute ~30 (30 min left): order of work tightened, ranking unchanged. First a running Node API connected to Postgres, test-first (health test). Then three parallel AI agents with separate files: (a) migrations for the MVP tables of TICKET-5/2/3, (b) API for TICKET-5/2/3 with unit tests first, (c) a very simple static HTML front end, written as ES modules so each panel maps to a Next.js component later. Required tickets only until all three work end to end.
- TICKET-6 received (urgent, stolen phone, daily limit 50000 cents per Asia/Manila day, `422 daily_limit`): placed 3rd, after TICKET-2 (it changes the transfer transaction) and ahead of TICKET-3. TICKET-1 and TICKET-4 dropped. Schema gets an index on transfers (from_account_id, created_at) now, so the limit query stays cheap.
- 15 minutes left: scope cut to TICKET-5 and TICKET-2 end to end; TICKET-6 only if time allows; TICKET-3 dropped even though it is required (caps delivery below L4), TICKET-1 and TICKET-4 dropped. Work moved from a nested `app/` repo into the cloned repo on `feature/wallet-mvp`.
