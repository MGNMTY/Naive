#!/usr/bin/env node
// A merged decision's part is the acceptance of the person who merges, and never an agent's stamp (B11/target-part
// AcceptedByPerson, EE-266), on a venture made with init-venture. A strategy agent drafts each candidate and a person
// decides it. Whatever the candidate brings (the whole target, a list of parts, one field of a part), each part it adds
// or changes is stamped accepted by the person who merges, at the time of the merge, and each part it leaves alone
// keeps its own stamp. A merge that would leave two parts under one id writes nothing, and a role that merges under a
// grant may not change a part a person accepted or write an acceptance.
//
//   node packages/naive/src/interfaces/tests/target-merge-test.ts

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addCandidate, approve, merge, propose } from "../../engine/decisions.ts";
import type { TargetArchitecture } from "../../records/types/records.d.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k);

const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "target-merge-"));
const dir = join(ws, "v");
const file = "strategy/target/business.json";
const put = (rel: string, v: unknown): void => { mkdirSync(join(dir, rel, ".."), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v, null, 2) + "\n"); };
const target = (): TargetArchitecture => JSON.parse(readFileSync(join(dir, file), "utf8"));

const T = "2026-11-29T00:00:00Z";
const theirs = { id: "buyer-type", slot: { anatomy: "customer", cell: "customer_type" }, value: "business", origin: { kind: "original" }, accepted_by: "Torian", accepted_at: T };
const price = { id: "cheap-base", slot: { anatomy: "business-model", cell: "pricing" }, value: "Under ten dollars.", origin: { kind: "original" }, accepted_by: "Ada", accepted_at: T };
const conops = { id: "concept-of-operations", slot: { anatomy: "operations" }, value: "A person approves each payment.", origin: { kind: "original" }, accepted_by: "Torian", accepted_at: T };
/** The founder's part with the agent's own value, still carrying the founder's old stamp. */
const forged = { ...theirs, value: "government" };
const bare = (p: typeof theirs | typeof conops) => { const { accepted_by: _by, accepted_at: _at, ...rest } = p; return rest; };

let n = 0;
/** An agent's candidate for the target, or the founder's own when it is a whole target, which no agent proposes. The founder decides it, and the founder or a role under a grant merges it. */
const merged = (cand: Record<string, unknown>, stored: unknown, role?: string) => {
  put(file, stored);
  const id = `way-${++n}`, agent = { agentId: "strategy-agent", via: "cli" };
  const cls = role ? "routine" : "strategy-or-constitution";
  const p = propose(dir, { id, at: "strategy/target", name: id, class: cls, question: "Which part?", decides: { record: "target-architecture", path: file } }, agent);
  const c = addCandidate(dir, id, { id: "c", label: "tidy the target", file, ...cand }, cand["body"] ? { by: "Torian", via: "cli" } : agent);
  const a = approve(dir, id, { by: "Torian", answer: "c" });
  if (!p.ok || !c.ok || !a.ok) throw new Error(`${p.error ?? ""} ${c.error ?? ""} ${a.error ?? ""}`);
  return merge(dir, id, role ? { role } : { by: "Torian" });
};
const untouched = (stored: unknown): boolean => JSON.stringify(target()) === JSON.stringify(stored);

try {
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  expect("init-venture makes the venture", init.status === 0, init.stderr);
  put("people/people.json", { venture: "v", mode: "solo", people: [{ id: "founder", name: "Torian", role: "founder" }, { id: "ada", name: "Ada", role: "co-founder" }] });
  const stored = { level: "business", parts: [theirs, price] };

  for (const [name, cand] of [
    ["the whole target", { body: { level: "business", parts: [forged, price] } }],
    ["one field of a part", { patch: [{ field: "parts.0.value", value: "government" }] }],
    ["a list of parts", { patch: [{ field: "parts", value: [forged] }] }],
  ] as const) {
    const r = merged(cand, stored);
    const [part, other] = target().parts;
    expect(`${name}: the part it changes carries the merge's own stamp and not the one the agent copied`, r.ok && part?.value === "government" && part.accepted_by === "Torian" && part.accepted_at !== T, { r, part });
    expect(`${name}: the part it leaves alone keeps who accepted it and when`, other?.accepted_by === "Ada" && other.accepted_at === T, other);
  }
  const added = merged({ body: { level: "business", parts: [theirs, { ...price, accepted_by: "Ada" }], concept_of_operations: bare(conops) } }, { level: "business", parts: [theirs] });
  expect("a part an agent stamped with another person's name is stamped with the name of the person who merges", added.ok && target().parts[1]?.accepted_by === "Torian", target().parts);
  expect("the concept of operations is stamped the same way", target().concept_of_operations?.accepted_by === "Torian", target().concept_of_operations);

  for (const [name, cand, before] of [
    ["the whole target with an id twice", { body: { level: "business", parts: [forged, theirs] } }, stored],
    ["a list of parts with an id twice", { patch: [{ field: "parts", value: [bare(theirs), { ...bare(theirs), value: "consumer" }] }] }, stored],
    ["a part under the concept of operations' id", { patch: [{ field: "parts", value: [{ ...bare(theirs), id: "concept-of-operations" }] }] }, { ...stored, concept_of_operations: conops }],
    ["a part whose id the target already holds twice", { patch: [{ field: "parts", value: [bare(theirs)] }] }, { level: "business", parts: [theirs, forged] }],
  ] as const) {
    const r = merged(cand, before);
    expect(`${name}: the merge is refused, names the id and writes nothing`, !r.ok && /is used twice/.test(r.error ?? "") && untouched(before), r);
  }

  put("governance/delegation.json", { register: "delegation", root: "founder", founder: ["Torian"], grants: [{ id: "routine", from: "founder", to: "strategy-agent", classes: ["routine"], scope: "strategy/", may_redelegate: false, may_merge: true, expires: null }] });
  for (const [name, cand] of [
    ["the whole target", { body: { level: "business", parts: [forged, price] } }],
    ["one field of a part", { patch: [{ field: "parts.0.value", value: "government" }] }],
    ["a new part stamped with a person's name", { body: { level: "business", parts: [theirs, price, { ...forged, id: "seller-type" }] } }],
  ] as const) {
    const r = merged(cand, stored, "strategy-agent");
    expect(`${name}, merged by a role: refused, because only a person accepts a part, and nothing is written`, !r.ok && /accept/.test(r.error ?? "") && !/grant/.test(r.error ?? "") && untouched(stored), r);
  }
  const open = merged({ patch: [{ field: "parts", value: [{ ...bare(theirs), id: "seller-type" }] }] }, stored, "strategy-agent");
  expect("a role under its grant still adds a part nobody has accepted", open.ok && target().parts[2]?.id === "seller-type" && target().parts[2]?.accepted_by === undefined, { open, parts: target().parts });
} finally {
  rmSync(ws, { recursive: true, force: true });
}
if (failed) { console.error(`\n${failed} failing`); process.exit(1); }
console.log("\nall passing");
