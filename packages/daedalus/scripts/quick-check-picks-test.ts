// The quick check runs the placement step for any change, because a new folder's README names no step that could find it,
// and it names the command that builds the Lean proofs when a file their build reads changed.
//
//   node packages/daedalus/scripts/quick-check-picks-test.ts

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { daedalus, steps } from "../../../test.ts";

const root = new URL("../../..", import.meta.url).pathname;
/** What the quick check would run if `path` were all that changed. It runs nothing. */
const listed = (path: string): string[] => {
  const r = spawnSync(process.execPath, ["packages/daedalus/scripts/quick-check.ts", "--list", "--base", "HEAD", "--among", path], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
  return r.stdout.split("\n").map((l) => l.trim());
};
const placement = steps.find((s) => s[2] === daedalus.placement.argv)?.[0] ?? "";

test("a new folder that holds only a README runs the placement step", () => {
  assert.notEqual(placement, "");
  const plan = listed("packages/naive/src/engine/a-new-folder/README.md");
  assert.ok(plan.includes(placement), plan.join("\n"));
});
test("a changed Lean proof names the command that builds the proofs, and another change does not", () => {
  const named = (path: string) => listed(path).some((l) => l.includes("packages/daedalus/scripts/lean-proofs.ts"));
  assert.equal(named("packages/naive/lean/Naive/New.lean"), true);
  assert.equal(named(".github/workflows/lean.yml"), true);
  assert.equal(named("packages/naive/src/engine/a-new-folder/README.md"), false);
});
