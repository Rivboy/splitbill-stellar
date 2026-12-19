// End-to-end testnet demo: creates a clinic-bill pool, funds fresh
// member accounts with Friendbot, pays each share on Stellar testnet,
// and writes the verifiable result to demo-result.json.
// No real funds. Secret keys are generated in-memory and never saved.
import { writeFile } from "node:fs/promises";
import { createPool, recordPayment, poolStatus } from "../src/pool.js";
import { newKeypair, fundWithFriendbot, payShare, xlmBalance, EXPLORER_TX, EXPLORER_ACCOUNT } from "../src/stellar.js";

const pool = createPool({
  id: "clinic-bill-001",
  title: "Family clinic bill pool",
  totalXlm: "90",
  members: ["Ada", "Bola", "Chidi"],
});

console.log(`Pool "${pool.title}": ${pool.totalXlm} XLM across ${pool.members.length} members`);

const collector = newKeypair(); // the clinic/family account receiving shares
await fundWithFriendbot(collector.publicKey());
console.log(`Collector: ${collector.publicKey()}`);
console.log(`  ${EXPLORER_ACCOUNT(collector.publicKey())}`);

const memberAccounts = {};
for (const member of pool.members) {
  const kp = newKeypair();
  await fundWithFriendbot(kp.publicKey());
  memberAccounts[member.name] = kp;
  console.log(`${member.name}: ${kp.publicKey()} (share ${member.shareXlm} XLM)`);
}

// Ada and Bola pay in full; Chidi pays half now, half later —
// partial payments are a first-class case, not an error.
const plan = [
  ["Ada", "30"],
  ["Bola", "30"],
  ["Chidi", "15"],
  ["Chidi", "15"],
];

for (const [name, amountXlm] of plan) {
  const hash = await payShare({
    fromKeypair: memberAccounts[name],
    toPublicKey: collector.publicKey(),
    amountXlm,
    poolId: pool.id,
  });
  recordPayment(pool, name, { txHash: hash, amountXlm, from: memberAccounts[name].publicKey() });
  console.log(`${name} paid ${amountXlm} XLM  tx ${hash}`);
  console.log(`  ${EXPLORER_TX(hash)}`);
}

const status = poolStatus(pool);
console.log("\nFinal status:", JSON.stringify(status, null, 2));
console.log(`Collector balance: ${await xlmBalance(collector.publicKey())} XLM (testnet)`);

const result = {
  network: "stellar-testnet",
  pool: status,
  collector: collector.publicKey(),
  collectorExplorer: EXPLORER_ACCOUNT(collector.publicKey()),
  members: Object.fromEntries(
    Object.entries(memberAccounts).map(([name, kp]) => [name, kp.publicKey()]),
  ),
  transactions: status.members.flatMap((m) =>
    m.payments.map((p) => ({ member: m.name, amountXlm: p.amountXlm, hash: p.txHash, explorer: EXPLORER_TX(p.txHash) })),
  ),
  ranAt: new Date().toISOString(),
};
await writeFile(new URL("../demo-result.json", import.meta.url), JSON.stringify(result, null, 2));
console.log("\nWrote demo-result.json");
