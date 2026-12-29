// A budget is a person's (docs/master/C2-9-finance-apqc-9-0, 9.1.2: "the budget is committed by a person"), on a business
// made with init-venture and through the one door: what an agent writes of one waits for a person, and what a person
// writes is live.
//
//   node packages/naive/src/router/budget-held-test.ts
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "./router.ts";

type Fields = Record<string, unknown>;
type Answer = { ok: boolean; error?: string; result?: { draft?: boolean; note?: string } };
const NAIVE = "packages/naive/src/interfaces/cli/naive.ts";

let workspace = "", dir = "";
before(() => {
  workspace = mkdtempSync(join(tmpdir(), "budget-"));
  dir = join(workspace, "v");
  const made = spawnSync(process.execPath, ["packages/naive/src/engine/init-venture.ts", dir, "v"], { encoding: "utf8" });
  assert.equal(made.status, 0, made.stderr);
});
after(() => rmSync(workspace, { recursive: true, force: true }));

const line = (amount: number, category = "software"): Fields => ({ category, period: "2027-01", kind: "spend", amount, source: "assumption: last year's bills" });
const budget = (id: string, lines: Fields[], more: Fields = {}): Fields => ({
  id, title: "2027", currency: "USD", scenario: "base", start: "2027-01", end: "2027-12",
  opening_cash: { amount: 1000, as_of: "2026-12-31", source: "money/_summary" }, lines, ...more,
});
const file = (id: string) => join(dir, "finance/budget", `${id}.json`);
const stored = (id: string): unknown => JSON.parse(readFileSync(file(id), "utf8")) as unknown;
const put = (record: Fields) => { mkdirSync(join(dir, "finance/budget"), { recursive: true }); writeFileSync(file(String(record["id"])), JSON.stringify(record)); };
const write = async (record: Fields, actor: "person" | "agent") => {
  const a = await call({ venture: "v", workspace, route: `finance/budget/${String(record["id"])}`, action: "write", input: record, actor, ...(actor === "agent" ? { actor_id: "finance-agent" } : {}) }) as Answer;
  assert.equal(a.ok, true, a.error);
  return a.result ?? {};
};

test("a budget Finance's agent makes waits for a person, and is live once a person accepts it", async () => {
  const held = await write(budget("made", [line(100)]), "agent");
  assert.equal(held.draft, true);
  assert.match(held.note ?? "", /for a person to accept/);
  assert.equal(existsSync(file("made")), false);
  const accepted = spawnSync(process.execPath, [NAIVE, "accept", "finance/budget/made", "--venture", "v", "--workspace", workspace, "--by", "founder"], { encoding: "utf8" });
  assert.equal(accepted.status, 0, accepted.stderr);
  assert.deepEqual((stored("made") as Fields)["lines"], [line(100)]);
});

test("an agent's change to a budget's lines, an amount or anything else waits, and the budget stays as it was", async () => {
  const live = budget("live", [line(100)]);
  await write(live, "person");
  const before = stored("live");
  for (const change of [budget("live", [line(100), line(50, "hosting")]), budget("live", [line(900)]), budget("live", []), budget("live", [line(100)], { opening_cash: { amount: 9, as_of: "2026-12-31", source: "assumption: less" } }), budget("live", [line(100)], { note: "Trimmed" })]) {
    assert.equal((await write(change, "agent")).draft, true, JSON.stringify(change));
    assert.deepEqual(stored("live"), before);
  }
});

test("a budget already on file still reads, a person changes it at once, and an agent does not", async () => {
  put(budget("older", [line(100)]));
  const read = await call({ venture: "v", workspace, route: "finance/budget/older", action: "read", actor: "agent", actor_id: "finance-agent" }) as { ok: boolean; result: Fields };
  assert.deepEqual(read.result["lines"], [line(100)]);
  assert.equal((await write(budget("older", [line(120)]), "person")).draft, false);
  assert.deepEqual((stored("older") as Fields)["lines"], [line(120)]);
  assert.equal((await write(budget("older", [line(130)]), "agent")).draft, true);
  assert.deepEqual((stored("older") as Fields)["lines"], [line(120)]);
});
