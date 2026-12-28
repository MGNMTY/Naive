// A commit given as nothing is refused at the MCP server and the HTTP port too (EE-758), also when both are empty. Read as
// "not given", a caller who meant to compare two commits would get a run that compared none.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { MemoryFs } from "../../../effect-base/src/fs.ts";
import { fakeProcess, Process } from "../../../effect-base/src/process.ts";
import { MemoryGitRepoPort } from "./driven.ts";
import { handleHttpRequest } from "./http.ts";
import { DaedalusKitLive } from "./kit.ts";
import { handleMcpLine } from "./mcp.ts";

const world = () => {
  const proc = fakeProcess();
  const layer = Layer.provideMerge(DaedalusKitLive, Layer.mergeAll(MemoryFs({}), Layer.succeed(Process, proc), MemoryGitRepoPort({ "/repo": { head: "abc123", trackedFiles: [] } })));
  return { proc, layer };
};
const PAIRS = [{ base: "", head: "" }, { base: " ", head: " " }, { base: "", head: "abc" }, { base: "main", head: "" }];

test("the MCP server refuses an empty commit, for one rule and for all, and starts nothing", async () => {
  for (const pair of PAIRS) {
    for (const [name, more] of [["daedalus_check_all", {}], ["daedalus_check_run", { id: "daedalus:lost-sentences" }]] as const) {
      const { proc, layer } = world();
      const raw = await Effect.runPromise(Effect.provide(handleMcpLine(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: { root: "/repo", ...more, ...pair } } }), { defaultRoot: "/repo" }), layer));
      assert.match((JSON.parse(raw!) as { error?: { message: string } }).error?.message ?? "", /is empty/, `${name} ${JSON.stringify(pair)}`);
      assert.deepEqual(proc.calls, []);
    }
  }
});

test("the HTTP port refuses an empty commit, for one rule and for all, and starts nothing", async () => {
  for (const pair of PAIRS) {
    for (const path of ["/v1/check/all", "/v1/checks/daedalus:lost-sentences"]) {
      const { proc, layer } = world();
      const answer = await Effect.runPromise(Effect.provide(handleHttpRequest("GET", `${path}?${new URLSearchParams({ root: "/repo", ...pair })}`, { defaultRoot: "/repo" }), layer));
      assert.equal(answer.status, 400, `${path} ${JSON.stringify(pair)}`);
      assert.match(JSON.stringify(answer.body), /is empty/);
      assert.deepEqual(proc.calls, []);
    }
  }
});
