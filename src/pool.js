// SplitBill pool logic: pure, deterministic, no network.
// Money is handled in stroops (1 XLM = 10,000,000 stroops) as BigInt
// so shares never drift from floating-point rounding.

export const STROOPS_PER_XLM = 10_000_000n;

export function xlmToStroops(xlm) {
  const [whole, frac = ""] = String(xlm).split(".");
  if (!/^\d+$/.test(whole) || !/^\d{0,7}$/.test(frac)) {
    throw new Error(`Invalid XLM amount: ${xlm}`);
  }
  return BigInt(whole) * STROOPS_PER_XLM + BigInt(frac.padEnd(7, "0") || "0");
}

export function stroopsToXlm(stroops) {
  const s = BigInt(stroops);
  const whole = s / STROOPS_PER_XLM;
  const frac = (s % STROOPS_PER_XLM).toString().padStart(7, "0").replace(/0+$/, "");
  return frac ? `${whole}.${frac}` : `${whole}`;
}

/** Split a total equally; leftover stroops go to the first members. */
export function splitEqually(totalStroops, count) {
  if (count < 1) throw new Error("Pool needs at least one member");
  const base = totalStroops / BigInt(count);
  const remainder = totalStroops % BigInt(count);
  return Array.from({ length: count }, (_, i) => base + (BigInt(i) < remainder ? 1n : 0n));
}

export function createPool({ id, title, totalXlm, members }) {
  if (!id || !title) throw new Error("Pool needs id and title");
  if (!Array.isArray(members) || members.length === 0) throw new Error("Pool needs members");
  const names = members.map((m) => (typeof m === "string" ? m : m.name));
  if (new Set(names).size !== names.length) throw new Error("Member names must be unique");
  const totalStroops = xlmToStroops(totalXlm);
  const shares = splitEqually(totalStroops, names.length);
  return {
    id,
    title,
    totalStroops: totalStroops.toString(),
    totalXlm: stroopsToXlm(totalStroops),
    members: names.map((name, i) => ({
      name,
      shareStroops: shares[i].toString(),
      shareXlm: stroopsToXlm(shares[i]),
      paidStroops: "0",
      payments: [], // { txHash, amountXlm, from, at }
    })),
    createdAt: new Date().toISOString(),
  };
}

/** Record a verified on-chain payment against a member's share. */
export function recordPayment(pool, memberName, { txHash, amountXlm, from }) {
  const member = pool.members.find((m) => m.name === memberName);
  if (!member) throw new Error(`Unknown member: ${memberName}`);
  if (!txHash) throw new Error("Payment needs a transaction hash");
  if (pool.members.some((m) => m.payments.some((p) => p.txHash === txHash))) {
    throw new Error(`Transaction already recorded: ${txHash}`);
  }
  const amount = xlmToStroops(amountXlm);
  member.paidStroops = (BigInt(member.paidStroops) + amount).toString();
  member.payments.push({ txHash, amountXlm: stroopsToXlm(amount), from, at: new Date().toISOString() });
  return pool;
}

export function poolStatus(pool) {
  const members = pool.members.map((m) => {
    const share = BigInt(m.shareStroops);
    const paid = BigInt(m.paidStroops);
    const owing = share > paid ? share - paid : 0n;
    return {
      name: m.name,
      shareXlm: m.shareXlm,
      paidXlm: stroopsToXlm(paid),
      owingXlm: stroopsToXlm(owing),
      settled: owing === 0n,
      payments: m.payments,
    };
  });
  const collected = members.reduce((sum, m) => sum + xlmToStroops(m.paidXlm), 0n);
  const total = BigInt(pool.totalStroops);
  return {
    id: pool.id,
    title: pool.title,
    totalXlm: pool.totalXlm,
    collectedXlm: stroopsToXlm(collected),
    remainingXlm: stroopsToXlm(total > collected ? total - collected : 0n),
    percentCollected: total === 0n ? 100 : Number((collected * 10000n) / total) / 100,
    complete: collected >= total,
    members,
  };
}
