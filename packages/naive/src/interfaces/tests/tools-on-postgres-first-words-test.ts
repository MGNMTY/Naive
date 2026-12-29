// What the MCP server says first, for a business on Postgres: it names only tools that the same caller is offered. Needs no
// database, because a first message reads none.
import assert from "node:assert/strict";
import { test } from "node:test";

process.env["NAIVE_DATABASE_URL"] = "postgres://nobody@127.0.0.1:1/none";
const { handle } = await import("../mcp/server.ts");

for (const [door, ctx] of [["in the harness's own window", undefined], ["over HTTP", {}]] as const) {
  test(`the first message ${door} names only tools offered there`, async () => {
    const answer = async (method: string): Promise<string> => JSON.stringify(await handle({ jsonrpc: "2.0", id: 1, method, params: {} }, undefined, ctx));
    const offered = new Set([...(await answer("tools/list")).matchAll(/"name":"(mentura_\w+)"/g)].map((m) => m[1]));
    const named = [...(await answer("initialize")).matchAll(/mentura_\w+/g)].map((m) => m[0]);
    assert.ok(offered.size > 0);
    assert.deepEqual(named.filter((n) => !offered.has(n)), []);
  });
}
