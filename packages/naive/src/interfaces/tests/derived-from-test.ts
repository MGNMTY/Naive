// What a program writes says what it was worked out from in a way the rest of Naive can read: the log names the file, and
// a change to that file finds the record, through the stale marks, the impact of a decision and the freshness report.
//   node packages/naive/src/interfaces/tests/derived-from-test.ts

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { entries } from "../../core/provenance.ts";
import { structural } from "../../engine/impact.ts";
import { notify } from "../../engine/stale.ts";
import { call } from "../../router/router.ts";

const ws = mkdtempSync(join(tmpdir(), "derived-from-")), dir = join(ws, "studio");
after(() => { rmSync(ws, { recursive: true, force: true }); });
const made = spawnSync(process.execPath, [new URL("../../engine/init-venture.ts", import.meta.url).pathname, dir, "studio", "--layout", "hidden"], { encoding: "utf8" });
assert.equal(made.status, 0, made.stderr);

const PROBLEM = "strategy/problem.json", ACME = "purpose/competitor/acme";
const write = async (route: string, input: unknown, more: Record<string, unknown> = {}): Promise<string> => {
  const r = await call({ venture: "studio", workspace: ws, route, action: "write", input, actor: "person", ...more }) as { ok: boolean; error?: string; result?: { written?: string } };
  assert.equal(r.ok, true, r.error);
  return r.result?.written ?? "";
};

test("a record a program wrote is found again when the record it was worked out from changes", async () => {
  await write("strategy/problem", { venture: "studio", statement: "Decisions get lost", segment: "People who work alone", evidence: [] });
  const file = await write(ACME, { id: "acme", name: "Acme" }, { via: "program", provenance: { derived_from: ["strategy/problem@86abcc4a2b88", "EE-026", "https://example.com/a"] } });
  assert.deepEqual(entries(dir).at(-1)?.derived_from?.slice(0, 3), [`${PROBLEM}@86abcc4a2b88`, "EE-026", "https://example.com/a"]);

  assert.deepEqual(structural(dir, { applies_to: [{ file: PROBLEM }] } as Parameters<typeof structural>[1]).records.filter((f) => f === file), [file]);

  const marked = notify(dir, { source: "venture", paths: PROBLEM });
  assert.match(JSON.stringify(marked), /acme/);

  const check = spawnSync(process.execPath, [new URL("../../platform/check-provenance.ts", import.meta.url).pathname, dir], { encoding: "utf8" });
  assert.doesNotMatch(check.stderr, /derived from/);
});
