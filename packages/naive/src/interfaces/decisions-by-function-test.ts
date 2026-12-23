// Tests where a decision lives in a business folder (B18, EE-054): in the top-level decisions/ folder, or in a
// decisions/ folder beside what it decides, such as strategy/decisions/. The folder's records take both in one order,
// and the offline checker finds a decision in another function's folder and one id held by two files.
//
//   node --test packages/naive/src/interfaces/decisions-by-function-test.ts
//
// It sits here because it reads the checker and the engine's folder reader together, as an upload will.

import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { checkFolder, decisionProblems, folderProblems, uploaded, type Finding, type FolderFile } from "../checks/check-folder.ts";
import { runPromise } from "../core/effect/run.ts";
import { decisionPlace, folderPaths, functionOfFolder, inFolder } from "../engine/folder-files.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Icp } from "../records/types/icp.record.ts";
import type { DecisionRecord } from "../records/types/records.d.ts";
import { TeamPlan } from "../records/types/team-plan.record.ts";

const EXAMPLES = new URL("../records/examples/", import.meta.url).pathname;
const RELAY = join(EXAMPLES, "software/ventures/relay");
const TOP = "decisions/pick.decision.json";
const BESIDE = "strategy/decisions/pick.decision.json";
const conventions = { version: "1", business: "relay" };

const open = (id: string, more: Partial<DecisionRecord> = {}): DecisionRecord => ({ id, question: "Which one?", status: "open", ...more });
const at = (path: string, content: unknown): FolderFile => ({ path, content });
const write = (dir: string, path: string, content: unknown): void => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), JSON.stringify(content));
};
const fresh = (): string => mkdtempSync(join(tmpdir(), "decisions-beside-"));
const relay = (): string => {
  const dir = join(fresh(), "relay");
  cpSync(RELAY, dir, { recursive: true });
  write(dir, ".naive/conventions.json", conventions);
  return dir;
};
const decisionRule = (found: readonly Finding[]): Finding[] => found.filter((f) => f.rule === "decision");

test("a decision's places: the top-level folder and a decisions/ folder beside what it decides, at any depth", () => {
  for (const path of [TOP, BESIDE, "strategy/goals/decisions/clients.decision.json", "products/decisions/pick.decision.json", "competitors/acme/decisions/pick.decision.json"]) assert.equal(decisionPlace(path), true, path);
  for (const path of ["strategy/pick.decision.json", "strategy/decisions/pick.json", "strategy/decisions/old/pick.decision.json", "_private/decisions/pick.decision.json", "strategy/_drafts/decisions/pick.decision.json", ".release/decisions/pick.decision.json", "strategy/icp/pick.json"]) assert.equal(decisionPlace(path), false, path);
});

test("the folder's records take a decision in either place, and still leave out a private one", () => {
  for (const path of [TOP, BESIDE]) {
    assert.equal(inFolder(path, { id: "pick" }), true, path);
    assert.equal(uploaded(at(path, open("pick"))), true, path);
    assert.equal(inFolder(path, { id: "pick", sensitive: true }), false, path);
  }
  assert.equal(inFolder("_private/decisions/pick.decision.json"), false);
  assert.equal(inFolder("strategy/_drafts/decisions/pick.decision.json"), false);
});

test("an upload reads both places in one order, whatever order the files were written in, and no nested business", async () => {
  const files = ["finance/decisions/spend.decision.json", TOP, "strategy/goals/decisions/clients.decision.json", BESIDE.replace("pick", "icp"), "decisions/a.decision.json"];
  const expected = ["decisions/a.decision.json", TOP, "finance/decisions/spend.decision.json", "strategy/decisions/icp.decision.json", "strategy/goals/decisions/clients.decision.json"];
  for (const order of [files, [...files].reverse()]) {
    const dir = fresh();
    write(dir, "venture.json", { id: "v" });
    write(dir, "portfolio/other/venture.json", { id: "other" });
    write(dir, "portfolio/other/strategy/decisions/theirs.decision.json", open("theirs"));
    for (const path of order) write(dir, path, open(path));
    assert.deepEqual(await runPromise(folderPaths(dir)), expected);
  }
});

test("a folder's function: a package folder's owner, a function's own name, or none", () => {
  assert.equal(functionOfFolder(BESIDE), "strategy");
  assert.equal(functionOfFolder("fund/decisions/terms.decision.json"), "finance");
  assert.equal(functionOfFolder("products/decisions/pick.decision.json"), "products");
  assert.equal(functionOfFolder(TOP), null);
  assert.equal(functionOfFolder("constructor/decisions/pick.decision.json"), null);
});

test("a decision under a function's folder that decides another function's record is a finding, by type or by path", () => {
  const byType = decisionProblems([at(BESIDE, open("pick", { decides: { record: Budget.id } }))]);
  assert.equal(byType.length, 1);
  assert.equal(byType[0]?.file, BESIDE);
  assert.equal(byType[0]?.rule, "decision");
  assert.match(byType[0]?.why ?? "", /decides budget, which finance owns, but strategy\/ is strategy's folder/);
  const byPath = decisionProblems([at("finance/decisions/pick.decision.json", open("pick", { decides: { path: "strategy/icp/builders.json" } }))]);
  assert.match(byPath[0]?.why ?? "", /decides strategy\/icp\/builders\.json, which strategy owns, but finance\/ is finance's folder/);
});

test("a decision in its owner's folder, at the top, or that names no owned record is no finding", () => {
  assert.deepEqual(decisionProblems([
    at(BESIDE, open("pick", { decides: { record: Icp.id } })),
    at("strategy/decisions/who.decision.json", open("who", { decides: { path: "strategy/icp/builders.json" } })),
    at("decisions/spend.decision.json", open("spend", { decides: { record: Budget.id } })),
    at("strategy/decisions/plain.decision.json", open("plain")),
    at("strategy/decisions/core.decision.json", open("core", { decides: { path: "venture.json" } })),
    at("governance/decisions/any.decision.json", open("any", { decides: { record: Budget.id } })),
    // operations/ is service delivery's folder and also keeps the team plan, which human capital owns.
    at("operations/decisions/staffing.decision.json", open("staffing", { decides: { record: TeamPlan.id } })),
  ]), []);
});

test("one id in two files is a finding on every file after the first, whatever order the files come in", () => {
  const files = [at(BESIDE, open("pick")), at(TOP, open("pick")), at("finance/decisions/pick.decision.json", open("pick")), at("decisions/other.decision.json", open("other"))];
  const found = decisionProblems(files);
  assert.deepEqual(found.map((f) => f.file), ["finance/decisions/pick.decision.json", BESIDE]);
  for (const f of found) assert.match(f.why, /holds decision pick, which decisions\/pick\.decision\.json already holds/);
  assert.deepEqual(decisionProblems([...files].reverse()), found);
  assert.deepEqual(decisionProblems([at(TOP, null), at(BESIDE, { question: "no id" }), at("strategy/icp/pick.json", { id: "pick" })]), []);
});

test("an acts log replays a decision beside its function as it does one at the top", () => {
  const act = (event: string): string => JSON.stringify({ at: "2026-12-01T00:00:00Z", who: "ada", as: "person", event, record: BESIDE });
  const found = (acts: string[]): Finding[] => folderProblems({ files: [at(BESIDE, open("pick"))], conventions, acts });
  assert.deepEqual(found([act("propose")]), []);
  assert.equal(found([act("withdraw")])[0]?.rule, "acts");
});

test("on a copy of the relay example: a decision moved beside its function passes, one elsewhere and one held twice fail", async () => {
  const dir = relay();
  mkdirSync(join(dir, "strategy/decisions"));
  renameSync(join(dir, "decisions/statement-icp.decision.json"), join(dir, "strategy/decisions/statement-icp.decision.json"));
  assert.deepEqual(await runPromise(checkFolder(dir)), []);
  assert.ok((await runPromise(folderPaths(dir))).includes("strategy/decisions/statement-icp.decision.json"));

  const moved = JSON.parse(readFileSync(join(dir, "strategy/decisions/statement-icp.decision.json"), "utf8")) as DecisionRecord;
  write(dir, "decisions/statement-icp.decision.json", moved);
  write(dir, "finance/decisions/who.decision.json", open("who", { decides: { record: Icp.id } }));
  const found = await runPromise(checkFolder(dir));
  assert.deepEqual(found.map((f) => [f.file, f.rule]), [["finance/decisions/who.decision.json", "decision"], ["strategy/decisions/statement-icp.decision.json", "decision"]]);
});

test("every shipped example keeps the rule, and its decisions beside a record are now among its records", async () => {
  for (const example of ["software/ventures/relay", "coaching/ventures/steadfast", "workspace/ventures/acme-labs", "workspace/ventures/northstar"]) assert.deepEqual(decisionRule(await runPromise(checkFolder(join(EXAMPLES, example)))), [], example);
  assert.ok((await runPromise(folderPaths(join(EXAMPLES, "workspace/ventures/northstar")))).includes("fund/decisions/thesis.decision.json"));
});
