# SplitBill Stellar

**One bill, many hands.** SplitBill turns a group bill — a family clinic
bill, rent, a shared celebration — into equal shares that each person pays
in Stellar XLM. Every payment is a real Stellar transaction with a hash
anyone can verify, and the pool page shows who has paid, who is owing, and
how close the pool is to complete.

Built for **Stellar Hacks: Full Orbit** (Dec 2026), on Stellar **testnet**:
no real funds, no seed phrases, fresh Friendbot-funded accounts per run.

## Why

In Nigeria, big family bills are rarely paid by one person — siblings and
relatives split them, often across cities and countries, with endless
"who has sent theirs?" messages. SplitBill makes the split explicit,
the shares exact to the stroop, and the proof public on-chain instead of
screenshots in a chat.

## How it works

1. **Create a pool** — title, total in XLM, member names. Shares are split
   equally in stroops (1 XLM = 10,000,000 stroops) with BigInt math, so
   shares always sum exactly to the total — no rounding drift.
2. **Members pay their share** — a Stellar payment to the collector
   account, tagged with memo `splitbill:<pool-id>`.
3. **Record the proof** — payments are only recorded with a transaction
   hash; the same hash can never be counted twice.
4. **Live status** — collected / remaining / percent, per-member settled
   or owing, and explorer links for every payment. Partial payments
   accumulate, because real life pays in parts.

## Run it

```bash
npm install
npm test          # 5 unit tests: splitting, settlement, duplicate-hash guard
npm run demo      # end-to-end on Stellar testnet (Friendbot-funded)
npm start         # status page + API on http://localhost:4173
```

`npm run demo` creates a 90 XLM family clinic-bill pool for Ada, Bola and
Chidi (30 XLM each), funds fresh testnet accounts, pays every share
(Chidi in two halves), and writes `demo-result.json` with the collector
account, member accounts, and every transaction hash with explorer links.

## API

| Route | What |
|---|---|
| `POST /api/pools` | Create a pool `{id, title, totalXlm, members[]}` |
| `GET /api/pools` | All pools with live status |
| `GET /api/pools/:id` | One pool's status |
| `POST /api/pools/:id/payments` | Record `{member, txHash, amountXlm, from}` |

## Design choices

- **Stroop-exact math** — BigInt everywhere; leftover stroops from an
  uneven split go to the first members, deterministically.
- **Proof over trust** — no payment counts without a tx hash, and hashes
  are deduplicated across the whole pool.
- **Testnet-safe** — secret keys are generated in memory per run and
  never written to disk or committed.

## Stack

Node.js (ES modules), `@stellar/stellar-sdk`, Horizon testnet,
zero-dependency HTTP server and status page.

## License

MIT
