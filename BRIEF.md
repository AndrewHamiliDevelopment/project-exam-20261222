# Build brief: wallet with transfers

A small company gives each of its 120 members a wallet. Members top up and send money to each other from their phones. The mobile network is unreliable, so the app retries requests that timed out.

Build a working MVP: back-end API, PostgreSQL, web front end, started together. No login.

## Tickets

Five tickets from the team's tracker, written by the people who reported them. **Required** tickets must all work for full delivery; **optional** tickets count only once every required ticket works. The numbers are labels, not an order: you choose the order, and ranking the tickets is part of the exam (see "Your plan" in `README.md`). A sixth ticket arrives during the exam.

### TICKET-1 (optional): Undoing a transfer sent by mistake

- **Reported by:** Support desk.
- **What they see:** Members who sent money to the wrong person ask us to undo it. We can only do that by editing records by hand.
- **What they need:** Reverse a transfer as a new, opposite entry; nothing is deleted.
- **Impact:** Two or three requests a week.

### TICKET-2 (required): Members cannot send money to each other

- **Reported by:** Ana, member.
- **What they see:** To pay a colleague back I have to withdraw cash. There is no way to send money from my wallet.
- **What they need:** Send money from one account to another. A balance never goes below zero. Every transfer and deposit request carries an `Idempotency-Key` header; a retry with the same key must not move money again and gets the same result as the first call.
- **Impact:** This is the main reason members asked for wallets.

### TICKET-3 (required): "Where did my money go?"

- **Reported by:** Support desk.
- **What they see:** Members ask why their balance is what it is, and we cannot show them.
- **What they need:** Each account shows its deposits and its incoming and outgoing transfers, newest first, and they add up to the balance.
- **Impact:** Most support calls about the wallet are this question.

### TICKET-4 (optional): Statement for reimbursement claims

- **Reported by:** Finance.
- **What they see:** Members attach phone screenshots to reimbursement claims, and we copy the numbers by hand.
- **What they need:** Download an account statement as CSV.
- **Impact:** About ten members a month.

### TICKET-5 (required): No wallets yet

- **Reported by:** Finance.
- **What they see:** Balances are kept in a spreadsheet that only finance can update.
- **What they need:** Create an account (it starts at zero), deposit money into it, see its balance.
- **Impact:** All 120 members.

## API contract

Keep these paths, fields and status codes; add anything else you need. Amounts are integers in cents. Responses are JSON.

| Method and path | Body | Success |
|---|---|---|
| `POST /api/accounts` | `{"name": "Ana"}` | `201` with the account |
| `GET /api/accounts/{id}` | | `200` with the account |
| `POST /api/accounts/{id}/deposits` + header `Idempotency-Key` | `{"amount_cents": 10000}` | `201` with the account |
| `POST /api/transfers` + header `Idempotency-Key` | `{"from_account_id": 1, "to_account_id": 2, "amount_cents": 2500}` | `201` with `{"id", "from_account_id", "to_account_id", "amount_cents", "created_at"}` |
| `GET /api/accounts/{id}/transactions` | | `200` with `[{"id", "kind", "amount_cents", "created_at"}]`, `kind` one of `deposit`, `transfer_in`, `transfer_out`, `amount_cents` positive |

An account is `{"id", "name", "balance_cents"}`. Not enough money gets `422`. A transfer or deposit without `Idempotency-Key` gets `400`. Other invalid input gets a `4xx` with a short JSON error message.

## Front end

Pages or panels for: the accounts with their balances, a deposit form, a transfer form, and one account's history. The client must not create a second transfer when the user double-clicks or retries. Show a loading state and the API's error messages (for example, not enough money).

## Stack

Your choice within: a back end in JavaScript or TypeScript (Node) or Python, PostgreSQL, and any web front end. Not accepted for this exam: React Native, Expo, native mobile, C#.
