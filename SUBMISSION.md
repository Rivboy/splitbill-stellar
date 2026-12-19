# SplitBill Stellar — DoraHacks submission pack

Hackathon: Stellar Hacks: Full Orbit
https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail
Deadline: Dec 29, 2026, 20:00 UTC / 21:00 WAT

## One-liner
One bill, many hands: group bills split into stroop-exact shares, each
paid in Stellar XLM with a verifiable transaction hash.

## Description (paste-ready)
SplitBill Stellar turns a group bill — a family clinic bill, rent, a
shared celebration — into equal shares each person pays in Stellar XLM.
Shares are split in stroops with BigInt math so they always sum exactly
to the total. Every payment is tagged with the pool id in the memo and
recorded only with its transaction hash, deduplicated so no payment can
count twice. Partial payments accumulate. The pool page shows collected,
remaining, who is settled and who is owing, with explorer proof beside
every name. Built solo, in-window, on Stellar testnet with fresh
Friendbot-funded accounts; no real funds.

## Evidence
- Repo: PENDING public push (local repo ready, see below)
- Demo video: splitbill-demo.mp4 (43s, voiceover + music + subtitles,
  audio verified mean -17.5 dB) — upload and paste link here
- Tests: 5/5 pass (`npm test`)
- Testnet accounts funded via Friendbot on Dec 19, 2026:
  - Collector: GBTLBYAMRVT2C7E2CHOP5ER4CVNXEULRVQMQWPPP3G6BRRT7T6BWNFSK
  - Ada: GBT5U7L6DP3XMN33EVNQ3B26R4F6CGX5ZSO43ZRRRL3NUCNZ6HC7FFEP
  - Bola: GBEHNYXFGHDHKRVZ6SOMEIYWZETHNB4G5J76GAD7NPN54RBFD6UPIBJ2
  - Chidi: GDNFHUCDXGCKJSEZOCUYRNW24E5UCAZDDYICPQUROLES6LX23EFXO7IT
- Transaction hashes: PENDING — the payment-submission step needs
  Divine's approval card tapped, then `npm run demo` completes and
  writes demo-result.json with 4 tx hashes + explorer links.
  Do not submit claiming hashes until that file exists.

## Honest limits
Testnet only. In-memory pools (no database yet). Equal splits only.
Demo video shows the intended completed flow.
