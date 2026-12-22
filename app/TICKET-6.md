**TICKET-6 (urgent): A stolen phone emptied a wallet**

- **Reported by:** Finance.
- **What they see:** A member's phone was stolen last night, and the thief sent the whole balance out within minutes.
- **What they need:** Each account may send at most 500.00 (50000 cents) per calendar day, Philippine time. A transfer that would go over the limit is refused. Deposits do not count.
- **API:** the refusal is `422` with an error code `daily_limit`.
- **Impact:** Every member's whole balance is at risk until this is in.
