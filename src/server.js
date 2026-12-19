// Tiny zero-dependency server: JSON API + status page.
// Pools live in memory; payments are recorded only with a real
// Stellar testnet transaction hash (see scripts/testnet-demo.js).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createPool, recordPayment, poolStatus } from "./pool.js";

const pools = new Map();
const PORT = process.env.PORT || 4173;

async function body(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
}

function json(res, code, data) {
  res.writeHead(code, { "content-type": "application/json" });
  res.end(JSON.stringify(data, null, 2));
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (req.method === "GET" && url.pathname === "/") {
      const html = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
      res.writeHead(200, { "content-type": "text/html" });
      return res.end(html);
    }
    if (req.method === "GET" && url.pathname === "/api/pools") {
      return json(res, 200, [...pools.values()].map(poolStatus));
    }
    if (req.method === "POST" && url.pathname === "/api/pools") {
      const data = await body(req);
      const pool = createPool(data);
      pools.set(pool.id, pool);
      return json(res, 201, poolStatus(pool));
    }
    const payMatch = url.pathname.match(/^\/api\/pools\/([^/]+)\/payments$/);
    if (req.method === "POST" && payMatch) {
      const pool = pools.get(decodeURIComponent(payMatch[1]));
      if (!pool) return json(res, 404, { error: "pool not found" });
      const { member, txHash, amountXlm, from } = await body(req);
      recordPayment(pool, member, { txHash, amountXlm, from });
      return json(res, 200, poolStatus(pool));
    }
    const getMatch = url.pathname.match(/^\/api\/pools\/([^/]+)$/);
    if (req.method === "GET" && getMatch) {
      const pool = pools.get(decodeURIComponent(getMatch[1]));
      if (!pool) return json(res, 404, { error: "pool not found" });
      return json(res, 200, poolStatus(pool));
    }
    return json(res, 404, { error: "not found" });
  } catch (err) {
    return json(res, 400, { error: err.message });
  }
});

server.listen(PORT, () => console.log(`SplitBill Stellar on http://localhost:${PORT}`));
