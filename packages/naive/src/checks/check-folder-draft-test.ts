// The folder checker on records in draft (EE-496; B7 record-draft.md, B18 sections 3 and 4): a draft with required
// fields missing passes and is listed, and nothing else gets easier.
//
//   node packages/naive/src/checks/check-folder-draft-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { folderProblems, folderToFill, type Folder } from "./check-folder.ts";

const conventions = { version: "1", business: "relay" };
const file = "legal/policies/refunds.json";
const draft = { id: "refunds", title: "Refunds", status: "draft" };
const left = ["topic", "purpose", "scope", "owner", "rules", "effective_from", "review_date"];
const folder = (records: Record<string, unknown>, acts: Folder["acts"] = null): Folder => ({ files: Object.entries(records).map(([path, content]) => ({ path, content })), conventions, acts });
const rules = (f: Folder) => folderProblems(f).map((x) => [x.file, x.rule]);

test("a half-filled draft passes, and the checker lists what is still to fill for each record", () => {
  const goal = "strategy/goals/customers.json";
  const f = folder({ [file]: draft, [goal]: { id: "customers", status: "proposed" } });
  assert.deepEqual(folderProblems(f), []);
  assert.deepEqual(folderToFill(f), [{ file, fields: left }, { file: goal, fields: ["statement", "kind"] }]);
});
test("a complete draft has nothing to fill and is not listed", () => {
  const whole = { ...draft, topic: "pricing", purpose: "p", scope: "s", owner: "founder", rules: [{ id: "r", text: "t" }], effective_from: "2027-01-01", review_date: "2028-01-01" };
  const f = folder({ [file]: whole, "legal/policies/returns.json": { ...draft, id: "returns" } });
  assert.deepEqual(folderProblems(f), []);
  assert.deepEqual(folderToFill(f).map((d) => d.file), ["legal/policies/returns.json"]);
});
test("the same record out of draft fails as before, and so does one that claims no state", () => {
  const { status: _status, ...silent } = draft;
  assert.deepEqual(rules(folder({ [file]: draft })), []);
  for (const record of [{ ...draft, status: "approved" }, { ...draft, status: "in-review" }, { ...draft, status: "retired" }, silent]) {
    const f = folder({ [file]: record });
    assert.equal(rules(f).length, left.length, JSON.stringify(rules(f)));
    assert.ok(rules(f).every(([where, rule]) => where === file && rule === "schema"));
    assert.deepEqual(folderToFill(f), []);
  }
});
test("a draft with a wrong value fails on that value alone, and its other fields are still listed", () => {
  for (const wrong of [{ title: 7 }, { colour: "red" }, { effective_from: "soon" }]) assert.deepEqual(rules(folder({ [file]: { ...draft, ...wrong } })), [[file, "schema"]], JSON.stringify(wrong));
  assert.deepEqual(folderToFill(folder({ [file]: { ...draft, title: 7 } })), [{ file, fields: left }]);
});
test("a decision with no question fails in every state: a decision has no draft", () => {
  for (const status of ["open", "decided"]) {
    const f = folder({ "decisions/price.decision.json": { id: "price", status } });
    assert.notDeepEqual(folderProblems(f), []);
    assert.deepEqual(folderToFill(f), []);
  }
  assert.equal(folderToFill(folder({ [file]: draft })).length, 1);
});
test("the acts log says who drafted it and when, and its replay ends in draft", () => {
  const act = (event: string) => JSON.stringify({ at: "2026-12-22T00:00:00Z", who: "founder", as: "person", event, record: file });
  const f = folder({ [file]: draft }, [act("create")]);
  assert.deepEqual(folderProblems(f), []);
  assert.equal(folderToFill(f).length, 1);
});
test("on disk: the command prints the list, exits 0, and carries it in --json", () => {
  const dir = mkdtempSync(join(tmpdir(), "folder-draft-"));
  try {
    for (const [path, content] of [[".naive/conventions.json", conventions], [file, draft]] as const) {
      mkdirSync(join(dir, path, ".."), { recursive: true });
      writeFileSync(join(dir, path), JSON.stringify(content));
    }
    const run = (...a: string[]) => spawnSync(process.execPath, ["packages/naive/src/checks/check-folder.ts", dir, ...a], { encoding: "utf8" });
    const said = run();
    assert.equal(said.status, 0, said.stdout + said.stderr);
    assert.ok(said.stdout.includes(`fill  ${file}: in draft, still to fill: ${left.join(", ")}\n`), said.stdout);
    assert.match(said.stdout, /1 record is a draft with fields still to fill/);
    assert.deepEqual((JSON.parse(run("--json").stdout) as { to_fill: unknown }).to_fill, [{ file, fields: left }]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
