// Stellar testnet helpers. Testnet only: no real funds, ever.
// Fresh keypairs are generated per run and funded by Friendbot.
import * as StellarSdk from "@stellar/stellar-sdk";

export const HORIZON_URL = "https://horizon-testnet.stellar.org";
export const FRIENDBOT_URL = "https://friendbot.stellar.org";
export const EXPLORER_TX = (hash) => `https://stellar.expert/explorer/testnet/tx/${hash}`;
export const EXPLORER_ACCOUNT = (id) => `https://stellar.expert/explorer/testnet/account/${id}`;

const server = new StellarSdk.Horizon.Server(HORIZON_URL);

export function newKeypair() {
  return StellarSdk.Keypair.random();
}

export async function fundWithFriendbot(publicKey) {
  const res = await fetch(`${FRIENDBOT_URL}?addr=${encodeURIComponent(publicKey)}`);
  if (!res.ok) throw new Error(`Friendbot failed for ${publicKey}: HTTP ${res.status}`);
  return res.json();
}

export async function xlmBalance(publicKey) {
  const account = await server.loadAccount(publicKey);
  const native = account.balances.find((b) => b.asset_type === "native");
  return native ? native.balance : "0";
}

/**
 * Pay `amountXlm` from `fromKeypair` to `toPublicKey`, tagged with the
 * pool id in the memo so judges can trace every share to its pool.
 * Returns the transaction hash.
 */
export async function payShare({ fromKeypair, toPublicKey, amountXlm, poolId }) {
  const account = await server.loadAccount(fromKeypair.publicKey());
  const fee = await server.fetchBaseFee();
  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: String(fee),
    networkPassphrase: StellarSdk.Networks.TESTNET,
  })
    .addOperation(
      StellarSdk.Operation.payment({
        destination: toPublicKey,
        asset: StellarSdk.Asset.native(),
        amount: String(amountXlm),
      }),
    )
    .addMemo(StellarSdk.Memo.text(`splitbill:${poolId}`.slice(0, 28)))
    .setTimeout(120)
    .build();
  tx.sign(fromKeypair);
  const result = await server.submitTransaction(tx);
  return result.hash;
}
