// One id names one idea on a decision (EE-211, "each live candidate's id is an option"): two ideas under one id would
// make the id a person answers with mean whichever was written first. No door puts two on a record, and where a stored
// record already holds two, the id decides and merges nothing until each has its own.
//
//   node packages/naive/src/interfaces/tests/decision-option-ids-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { theRouter } from "../../core/effect/router-port.ts";
import { runPromise } from "../../core/effect/run.ts";
import { addCandidate, approve, merge, propose, withdraw } from "../../engine/decisions.ts";
import type { Answer } from "../../router/router.ts";
await import("../../router/router.ts");
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);

const idea = (id: string, said: string, o: object = {}) => ({ id, label: said, body: { said }, proposed_by: { kind: "agent" as const, id: "strategy-agent" }, ...o });
const PLAN = { id: "plan", question: "Which plan?", status: "open" as const, decides: { path: "notes/plan.json" }, provenance: { drafted_by: { kind: "agent" as const, id: "strategy-agent" } } };
const business = (stored?: object) => {
  const ws = mkdtempSync(join(tmpdir(), "option-ids-")), dir = join(ws, "ventures/acme"), file = "decisions/plan.decision.json";
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  const read = (rel: string): unknown => (existsSync(join(dir, rel)) ? JSON.parse(readFileSync(join(dir, rel), "utf8")) as unknown : null);
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "discovery", owner: "self", status: "active", layers: {} });
  put("people/people.json", { people: [{ id: "maya", name: "Maya" }] });
  if (stored) put(file, stored);
  return { dir, now: () => read(file) as { status: string; answer?: string; candidates?: { id: string }[] } | null, plan: () => read("notes/plan.json"),
    write: async (input: object, by: object): Promise<Answer> => (await runPromise(theRouter()!({ venture: "acme", workspace: ws, route: "decisions/plan", action: "write", input, ...by }))) as Answer };
};
const TWO = [idea("c", "one"), idea("c", "two")], SAYS = /plan.*two options.*\bc\b/s;

test("an agent's proposal with two ideas under one id is refused, and nothing is written", () => {
  const b = business(), r = propose(b.dir, { id: "plan", question: "Which plan?", decides: { path: "notes/plan.json" }, candidates: TWO }, { agentId: "strategy-agent" });
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", SAYS);
  assert.equal(b.now(), null);
});
for (const by of [{ actor: "agent", actor_id: "strategy-agent" }, { actor: "person", actor_id: "maya" }]) test(`the router refuses the same record from ${by.actor === "person" ? "a person" : "an agent"}`, async () => {
  const b = business(), r = await b.write({ ...PLAN, candidates: TWO }, by);
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", SAYS);
  assert.equal(b.now(), null);
});
test("a withdrawn idea keeps its id, so a new idea does not take it", async () => {
  const b = business(), r = await b.write({ ...PLAN, candidates: [idea("c", "one", { withdrawn_by: "maya", withdrawn_at: "2026-12-26T00:00:00Z" }), idea("c", "two")] }, { actor: "person", actor_id: "maya" });
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", SAYS);
});
test("a stored decision that holds two under one id is not decided by that id, and still by another", () => {
  const b = business({ ...PLAN, candidates: [...TWO, idea("d", "three")] });
  const r = approve(b.dir, "plan", { by: "maya", answer: "c" });
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", SAYS);
  assert.equal(b.now()?.status, "open");
  assert.equal(approve(b.dir, "plan", { by: "maya", answer: "d" }).ok, true);
  assert.equal(merge(b.dir, "plan", { by: "maya" }).ok, true);
  assert.deepEqual(b.plan(), { said: "three" });
});
test("one already decided by such an id merges nothing", () => {
  const b = business({ ...PLAN, status: "decided", answer: "c", candidates: TWO, provenance: { ...PLAN.provenance, approved_by: "maya", approved_at: "2026-12-26T00:00:00Z" } });
  const r = merge(b.dir, "plan", { by: "maya" });
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", SAYS);
  assert.equal(b.plan(), null);
});
test("a write that gives each idea its own id clears it", async () => {
  const b = business({ ...PLAN, candidates: TWO });
  assert.equal((await b.write({ ...PLAN, candidates: [idea("c", "one"), idea("e", "two")] }, { actor: "person", actor_id: "maya" })).ok, true);
  assert.equal(approve(b.dir, "plan", { by: "maya", answer: "e" }).ok, true);
  assert.equal(merge(b.dir, "plan", { by: "maya" }).ok, true);
  assert.deepEqual(b.plan(), { said: "two" });
});
test("putting back an idea Maya withdrew still works", () => {
  const b = business({ ...PLAN, candidates: [idea("c", "one")] });
  assert.equal(withdraw(b.dir, "plan", { by: "maya", option: "c", why: "Not now" }).ok, true);
  assert.equal(addCandidate(b.dir, "plan", { id: "c", label: "one again", body: { said: "again" } }, { by: "maya" }).ok, true);
  assert.equal(b.now()?.candidates?.length, 1);
});
