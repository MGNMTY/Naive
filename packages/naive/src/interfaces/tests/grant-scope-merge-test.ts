#!/usr/bin/env node
// A role merges only inside its grant's scope, whatever names the files the merge writes (EE-211, governance's
// delegation record). A decision's own applies_to names them for a plain answer; a chosen candidate names its own, as
// a whole record or as fields. A role whose grant covers finance/ merges a candidate there and is refused one that
// writes the strategy, and a person who merges is held to no grant.
//
//   node packages/naive/src/interfaces/tests/grant-scope-merge-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addCandidate, approve, merge, propose } from "../../engine/decisions.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k);

const ws = mkdtempSync(join(tmpdir(), "grant-scope-"));
const dir = join(ws, "v");
const put = (rel: string, v: unknown): void => { mkdirSync(join(dir, rel, ".."), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v, null, 2) + "\n"); };
const read = (rel: string): string | null => (existsSync(join(dir, rel)) ? readFileSync(join(dir, rel), "utf8") : null);

let n = 0;
/** An agent's candidate, decided by the founder, then merged by the role that holds the grant, or by the founder. */
const merged = (cand: Record<string, unknown>, who: { role: string } | { by: string } = { role: "finance-agent" }) => {
  const id = `way-${++n}`, agent = { agentId: "finance-agent", via: "cli" };
  const p = propose(dir, { id, at: "finance/plan", name: id, class: "routine", question: "Which one?", decides: { path: "finance/plan.json" } }, agent);
  const c = addCandidate(dir, id, { id: "c", label: "tidy the plan", ...cand }, agent);
  const a = approve(dir, id, { by: "Torian", answer: "c" });
  if (!p.ok || !c.ok || !a.ok) throw new Error(`${p.error ?? ""} ${c.error ?? ""} ${a.error ?? ""}`);
  return merge(dir, id, who);
};

try {
  const init = spawnSync(process.execPath, [new URL("../../engine/init-venture.ts", import.meta.url).pathname, dir, "v"], { encoding: "utf8" });
  expect("init-venture makes the venture", init.status === 0, init.stderr);
  put("people/people.json", { venture: "v", mode: "solo", people: [{ id: "founder", name: "Torian", role: "founder" }] });
  put("governance/delegation.json", { register: "delegation", root: "founder", founder: ["Torian"], grants: [{ id: "g", from: "founder", to: "finance-agent", classes: ["routine"], scope: "finance/", may_redelegate: false, may_merge: true, expires: null }] });
  put("strategy/notes.json", { said: "the founder's own words" });
  const before = read("strategy/notes.json");

  for (const [name, cand] of [
    ["a candidate that brings a whole record", { file: "strategy/notes.json", body: { said: "the agent's words" } }],
    ["a candidate that patches a field", { patch: [{ file: "strategy/notes.json", field: "said", value: "the agent's words" }] }],
    ["a candidate that patches two records, one of them", { patch: [{ file: "finance/plan.json", field: "said", value: "x" }, { file: "strategy/notes.json", field: "said", value: "x" }] }],
  ] as const) {
    const r = merged(cand);
    expect(`${name} outside the grant's scope: the role is refused and nothing is written`, !r.ok && /outside the scope/.test(r.error ?? "") && read("strategy/notes.json") === before && read("finance/plan.json") === null, r);
  }
  const inside = merged({ file: "finance/plan.json", body: { said: "the plan" } });
  expect("the role merges a candidate inside its grant's scope", inside.ok && /the plan/.test(read("finance/plan.json") ?? ""), inside);
  const person = merged({ file: "strategy/notes.json", body: { said: "agreed" } }, { by: "Torian" });
  expect("the founder merges one outside it", person.ok && /agreed/.test(read("strategy/notes.json") ?? ""), person);
} finally {
  rmSync(ws, { recursive: true, force: true });
}
if (failed) { console.error(`\n${failed} failing`); process.exit(1); }
console.log("\nall passing");
