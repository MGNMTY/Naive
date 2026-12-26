// Every decided decision is a person's (Decision.tla, ByPerson; packages/naive/src/engine/kinds/decision.ts), asked of the
// real router on a business whose only person is Maya. A decided decision that names a role, or somebody the business
// does not know, is refused with nothing written, a held draft that does so is not accepted, and a business that records
// no one yet still refuses a role.
//
//   node packages/naive/src/engine/kinds/decision-by-person-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { theRouter } from "../../core/effect/router-port.ts";
import { runPromise } from "../../core/effect/run.ts";
import { approve } from "../decisions.ts";
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);

const business = (people: readonly { id: string; name: string }[] = [{ id: "maya", name: "Maya" }]) => {
  const ws = mkdtempSync(join(tmpdir(), "by-person-")), dir = join(ws, "ventures/acme"), file = join(dir, "decisions/price.decision.json");
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "discovery", owner: "self", status: "active", layers: {} });
  if (people.length) put("people/people.json", { people });
  put("decisions/price.decision.json", { id: "price", question: "What price?", status: "open" });
  return { dir, now: () => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) as { status: string; provenance?: { approved_by?: string } } : null),
    decided: (by: string, o: object = {}) => runPromise(theRouter()!({ venture: "acme", workspace: ws, route: "decisions/price", action: "write", actor: "person", actor_id: "maya",
      input: { id: "price", question: "What price?", status: "decided", answer: "$20", provenance: { drafted_by: { kind: "agent", id: "strategy-agent" }, approved_by: by, approved_at: "2026-12-26T00:00:00Z", phase: "discovery" } }, ...o })) };
};
for (const by of ["strategy-agent", "bob"]) test(`ByPerson: no decision is on file as decided by ${by}, who is no person of the business`, async () => {
  const b = business();
  assert.equal(approve(b.dir, "price", { by, answer: "$20" }).ok, false, "naive decide refuses that name");
  const r = await b.decided(by);
  console.log(`the router answered ok=${r.ok}; on file: ${JSON.stringify(b.now())}`);
  assert.equal(b.now()?.status, "open");
});
test("ByPerson: the same write naming Maya lands", async () => { const b = business(); assert.ok((await b.decided("maya")).ok); assert.equal(b.now()?.provenance?.approved_by, "maya"); });
test("ByPerson: a decided decision keeps its answer when a write names nobody of the business", async () => {
  const b = business();
  assert.ok((await b.decided("maya")).ok);
  const r = await b.decided("bob");
  assert.equal(r.ok, false);
  assert.match(String(r.error), /only a person approves a decision: bob is not a person/);
  assert.equal(b.now()?.provenance?.approved_by, "maya");
});
test("ByPerson: a person's yes to an agent's draft that names the agent decides nothing, and one that names Maya does", async () => {
  for (const [by, status] of [["strategy-agent", "open"], ["maya", "decided"]] as const) {
    const b = business(), held = "_drafts/decisions__price.decision.json.draft";
    assert.ok((await b.decided(by, { actor: "agent", actor_id: "strategy-agent" })).ok, "an agent's decided write waits as a draft");
    assert.equal(b.now()?.status, "open");
    const yes = await b.decided(by, { input: JSON.parse(readFileSync(join(b.dir, held), "utf8")) as unknown, provenance: { activity: "accept", derived_from: [held], agent: { id: "maya" } } });
    assert.equal(yes.ok, status === "decided", JSON.stringify(yes));
    assert.equal(b.now()?.status, status);
  }
});
test("ByPerson: a business that records no one yet takes a name, as naive decide does, and still refuses a role", async () => {
  const b = business([]);
  assert.equal((await b.decided("strategy-agent")).ok, false);
  assert.equal(b.now()?.status, "open");
  assert.ok((await b.decided("Maya")).ok);
});
