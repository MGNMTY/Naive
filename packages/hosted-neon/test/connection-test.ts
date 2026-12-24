// The connection over HTTP, on two copies that take turns, as Neon may send any request to any copy. It uses Effect's own
// MCP client. Who signs in, on which copy, and whether that copy is still there must make no difference.
//   node packages/hosted-neon/test/connection-test.ts
import assert from "node:assert/strict";
import { type Copy, startCopy } from "./copies.ts";
import { makeDatabase, startPostgres } from "./postgres.ts";
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";

const pg = await startPostgres(5900 + (process.pid % 90)), db = "naive";
// Our own organization, with no record of it invented: what is tested is who may ask, not what it says.
await makeDatabase(pg, db, [{ business: { id: "magnanimity", name: "Magnanimity" }, people: [{ id: "torian", name: "Torian", role: "founder", key: "own-key", aiKey: "ai-key" }, { id: "reader", name: "Test person", role: "reader", key: "reader-key", aiKey: "reader-ai-key" }],
  rights: { founder: { "*": ["read", "write", "approve"] }, reader: { competitor: ["read"] } }, gated: ["icp"] }]);

type Message = { readonly result?: { readonly content?: readonly { readonly text: string }[]; readonly tools?: readonly { readonly name: string }[] }; readonly error?: { readonly message: string } };
const NEW = "2026-07-28";
let n = 0;
const post = async (to: Copy, key: string | null, method: string, params: Record<string, unknown>, protocol: string, session?: string) => {
  const modern = protocol === NEW, id = ++n;
  const answer = await to.at("/mcp", { method: "POST",
    headers: { accept: "application/json, text/event-stream", "content-type": "application/json", "mcp-protocol-version": protocol, ...(modern ? { "mcp-method": method, ...(typeof params["name"] === "string" ? { "mcp-name": params["name"] } : {}) } : {}), ...(key === null ? {} : { authorization: `Bearer ${key}` }), ...(session ? { "mcp-session-id": session } : {}) },
    body: JSON.stringify({ jsonrpc: "2.0", ...(method.startsWith("notifications/") ? {} : { id }), method, params: modern ? { ...params, _meta: { "io.modelcontextprotocol/protocolVersion": protocol, "io.modelcontextprotocol/clientCapabilities": {}, "io.modelcontextprotocol/clientInfo": { name: "test", version: "1" } } } : params }) });
  const text = await answer.text(), data = text.split("\n").filter((l) => l.startsWith("data: ")).map((l) => l.slice(6)).at(-1) ?? text;
  let message: Message = {};
  try { message = JSON.parse(data) as Message; } catch { /* a refusal in plain words */ }
  return { status: answer.status, session: answer.headers.get("mcp-session-id") ?? undefined, message, text };
};
const words = (m: Message) => m.result?.content?.[0]?.text ?? m.error?.message ?? "";
const hello = (to: Copy, key: string, OLD: string) => post(to, key, "initialize", { protocolVersion: OLD, capabilities: {}, clientInfo: { name: "test", version: "1" } }, OLD);
const read = (type: string) => ({ name: "read_records", arguments: { type } });
const say = (l: string) => console.log(l);

try {
  let [a, b] = await Promise.all([startCopy(pg, db), startCopy(pg, db)]) as [Copy, Copy];
  for (const key of [null, "wrong"]) assert.equal((await post(a, key, "tools/list", {}, NEW)).status, 401);
  say("no key, or an unknown one, is refused with 401");

  for (const c of [a, b, a]) assert.deepEqual((await post(c, "ai-key", "tools/list", {}, NEW)).message.result?.tools?.length, 6);
  say("the newest protocol: every request stands alone, on either copy");

  const mixed = await Promise.all(Array.from({ length: 60 }, async (_, i) => ({ reader: i % 2 === 1, said: words((await post(i % 4 < 2 ? a : b, i % 2 ? "reader-ai-key" : "ai-key", "tools/call", read("icp"), NEW)).message) })));
  for (const m of mixed) if (m.reader) assert.match(m.said, /reader may not read icp/); else assert.equal(m.said, "[]");
  say("60 requests at once from two people: each got its own answer");

  const propose = { name: "change_record", arguments: { type: "icp", id: "x", base: 0, value: {}, reads: [] } };
  assert.match(words((await post(a, "reader-ai-key", "tools/call", propose, NEW)).message), /icp/);

  await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s`update member set until = now() where person = 'reader'`));
  assert.match(words((await post(a, "reader-ai-key", "tools/call", read("competitor"), NEW)).message), /may not read/);
  say("a right taken away is gone at the next request");

  assert.equal((await hello(a, "wrong", "2025-11-25")).status, 401);
  for (const OLD of ["2025-11-25", "2025-06-18", "2025-03-26"]) {
    const met = await hello(a, "ai-key", OLD);
    assert.equal(met.status, 200);
    assert.equal(met.session, undefined);
    for (const c of [a, b]) {
      assert.equal((await post(c, "ai-key", "notifications/initialized", {}, OLD)).status, 202);
      assert.equal((await post(c, "ai-key", "tools/list", {}, OLD)).message.result?.tools?.length, 6);
      assert.equal(words((await post(c, "ai-key", "tools/call", read("icp"), OLD, "a session from a copy that is gone")).message), "[]");
      assert.equal((await post(c, "wrong", "tools/list", {}, OLD)).status, 401);
    }
  }
  await a.kill();
  a = await startCopy(pg, db);
  assert.equal(words((await post(a, "ai-key", "tools/call", read("icp"), "2025-06-18")).message), "[]");
  say("three older protocols: signed in on one copy, answered by either, and by a new one after the first was killed");

  // What Neon does with a copy it no longer needs: the answer on its way must still arrive.
  const late = Array.from({ length: 20 }, () => post(b, "ai-key", "tools/call", read("icp"), NEW));
  await Promise.all(late.slice(0, 1));
  const how = await b.end(), got = await Promise.allSettled(late);
  assert.match(how, /^0 stopped/);
  assert.equal(got.filter((g) => g.status === "fulfilled" && words(g.value.message) === "[]").length, 20);
  say(`asked to end with 20 answers on their way: all arrived, ${how.slice(2)}`);
  b = await startCopy(pg, db);
  await Promise.all([a.end(), b.end()]);
} finally { pg.stop(); }
process.exit();
