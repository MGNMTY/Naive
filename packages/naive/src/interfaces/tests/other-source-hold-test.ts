// A write that waits for a person at home does not land in another source (EE-300, EE-306, EE-210; the model Decision.tla,
// OnlyPersonDecides). The real router, on a business whose source map keeps some record types in another folder: a write
// there lands at once and nothing waits as a draft, so an agent's decided decision, its approved requisition, its move
// that only a person makes, its settled goal and its write under a rule the business set are each refused with nothing
// written, and a person's own write lands.
//
//   node packages/naive/src/interfaces/tests/other-source-hold-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { theRouter } from "../../core/effect/router-port.ts";
import { runPromise } from "../../core/effect/run.ts";
import type { Answer } from "../../router/router.ts";
await import("../../router/router.ts");
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);

const OPEN = { id: "price", question: "What price?", status: "open", provenance: { drafted_by: { kind: "agent", id: "strategy-agent" } } };
const decided = (by: string, answer = "$20") => ({ ...OPEN, status: "decided", answer, provenance: { ...OPEN.provenance, approved_by: by, approved_at: "2026-12-26T00:00:00Z", phase: "discovery" } });
const business = (stored: object | null = OPEN, writes = "direct") => {
  const ws = mkdtempSync(join(tmpdir(), "decision-source-")), dir = join(ws, "ventures/acme"), file = join(ws, "shared/decisions/price.decision.json");
  const put = (f: string, v: unknown): void => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(v)); };
  put(join(dir, "venture.json"), { id: "acme", name: "Acme", parent: null, phase: "discovery", owner: "self", status: "active", layers: {} });
  put(join(dir, "people/people.json"), { people: [{ id: "maya", name: "Maya" }] });
  mkdirSync(join(ws, "shared"), { recursive: true });
  put(join(dir, "knowledge/sources.json"), { sources: [{ id: "shared", connector: "filesystem", root: "../../shared", writes }], records: { "decision-record": "shared", requisition: "shared", goal: "shared", product: "shared", "corrective-action": "shared" } });
  if (stored) put(file, stored);
  return {
    put: (f: string, v: unknown) => put(join(dir, f), v),
    there: (f: string) => (existsSync(join(ws, "shared", f)) ? JSON.parse(readFileSync(join(ws, "shared", f), "utf8")) as Record<string, unknown> : null),
    send: async (route: string, input: object, by: object): Promise<Answer> => (await runPromise(theRouter()!({ venture: "acme", workspace: ws, route, action: "write", input, ...by }))) as Answer,
    lock: () => {
      const name = ".price.decision.json.lock", held = join(dirname(file), name);
      writeFileSync(held, String(process.pid));
      // A writer that waits keeps its own claim beside the lock, named after it.
      return { waiting: () => readdirSync(dirname(file)).filter((n) => n.startsWith(`${name}.`)).length, release: () => rmSync(held) };
    },
    now: () => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) as { status: string; question: string; answer?: string } : null),
    write: async (input: object, by: object): Promise<Answer> => (await runPromise(theRouter()!({ venture: "acme", workspace: ws, route: "decisions/price", action: "write", input, ...by }))) as Answer,
  };
};
const agent = { actor: "agent", actor_id: "strategy-agent" }, maya = { actor: "person", actor_id: "maya" };

for (const by of ["maya", "strategy-agent"]) test(`OnlyPersonDecides: an agent's decided decision that names ${by} is refused, and the question stays open`, async () => {
  const b = business(), r = await b.write(decided(by), agent);
  assert.equal(b.now()?.status, "open");
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /shared.*a person writes it there/s);
});
test("OnlyPersonDecides: an agent does not file a decision already decided", async () => {
  const b = business(null);
  assert.equal((await b.write(decided("maya"), agent)).ok, false);
  assert.equal(b.now(), null);
});
test("OnlyPersonDecides: an agent does not change, reopen or withdraw what Maya decided", async () => {
  const b = business(decided("maya"));
  for (const input of [decided("maya", "$90"), OPEN, { ...OPEN, status: "withdrawn", withdrawn_by: "maya", withdrawn_at: "2026-12-26T00:00:00Z" }]) {
    assert.equal((await b.write(input, agent)).ok, false, JSON.stringify(input));
    assert.deepEqual([b.now()?.status, b.now()?.answer], ["decided", "$20"]);
  }
});
test("an agent still proposes and rewords an open question there", async () => {
  const b = business(null);
  assert.equal((await b.write(OPEN, agent)).ok, true);
  const r = await b.write({ ...OPEN, question: "What monthly price?" }, agent);
  assert.equal(r.ok, true, r.error);
  assert.equal(b.now()?.question, "What monthly price?");
});
test("Maya decides there, and revises her answer", async () => {
  const b = business();
  for (const answer of ["$20", "$25"]) {
    const r = await b.write(decided("maya", answer), maya);
    assert.equal(r.ok, true, r.error);
    assert.equal(b.now()?.answer, answer);
  }
});
test("nobody brings a withdrawn decision back there, a person included", async () => {
  const b = business({ ...OPEN, status: "withdrawn", withdrawn_by: "maya", withdrawn_at: "2026-12-26T00:00:00Z" });
  assert.equal((await b.write(OPEN, maya)).ok, false);
  assert.equal(b.now()?.status, "withdrawn");
});
test("two answers sent together: one of them stands, and when one is refused it is because the record changed", async () => {
  const b = business(), said = await Promise.all(["$20", "$25"].map((a) => b.write(decided("maya", a), maya)));
  const kept = b.now()?.answer;
  assert.ok(kept === "$20" || kept === "$25");
  const lost = said.find((r) => !r.ok);
  if (lost) assert.match(lost.error ?? "", /changed|version/);
});
test("two answers at once, both judged from the open question: one lands and the other is refused", async () => {
  const b = business(), lock = b.lock();
  let ended = 0;
  const answers = ["$20", "$25"].map((a) => b.write(decided("maya", a), maya).finally(() => { ended++; }));
  // Both have read the open question once both wait for the lock the source holds around its compare.
  while (!ended && lock.waiting() < 2) await new Promise((next) => setImmediate(next));
  lock.release();
  const said = await Promise.all(answers), lost = said.filter((r) => !r.ok);
  assert.equal(lost.length, 1, "exactly one of the two is refused");
  assert.match(lost[0]?.error ?? "", /changed|version/);
  assert.equal(b.now()?.answer, said[0]?.ok ? "$20" : "$25", "the answer that was accepted is the one that stands");
});
test("a read-only source still says that it is read-only to the person who decides", async () => {
  const b = business(OPEN, "none");
  assert.match((await b.write(decided("maya"), maya)).error ?? "", /read-only/);
});

const REQUISITION = { id: "clay", requested_by: "maya", purpose: "Clay for the first batch", lines: [{ description: "Clay", quantity: 1 }] };
test("an agent does not approve spending there, and Maya does", async () => {
  const b = business(), approved = { ...REQUISITION, status: "approved", approved_by: "Maya" };
  const r = await b.send("supply-chain/requisitions/clay", approved, { actor: "agent", actor_id: "supply-chain-agent" });
  assert.equal(b.there("supply-chain/requisitions/clay.json"), null);
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /requisition is a spend-money decision.*a person writes it there/s);
  for (const status of ["draft", "submitted"]) { const w = await b.send("supply-chain/requisitions/clay", { ...REQUISITION, status }, maya); assert.equal(w.ok, true, w.error); }
  const yes = await b.send("supply-chain/requisitions/clay", approved, maya);
  assert.equal(yes.ok, true, yes.error);
  assert.equal(b.there("supply-chain/requisitions/clay.json")?.["status"], "approved");
});
test("a lifecycle's own table is asked there too: a move it has no row for is refused for Maya", async () => {
  const b = business();
  assert.equal((await b.send("supply-chain/requisitions/clay", { ...REQUISITION, status: "draft" }, maya)).ok, true);
  assert.equal((await b.send("supply-chain/requisitions/clay", { ...REQUISITION, status: "fulfilled" }, maya)).ok, false);
  assert.equal(b.there("supply-chain/requisitions/clay.json")?.["status"], "draft");
});
test("an agent does not settle a goal there", async () => {
  const b = business(), goal = { id: "first-sale", statement: "Sell one kiln", kind: "venture", status: "active" };
  const set = await b.send("strategy/goals/first-sale", goal, maya);
  assert.equal(set.ok, true, set.error);
  const r = await b.send("strategy/goals/first-sale", { ...goal, status: "met", result: { note: "Sold one" } }, agent);
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /a person writes it there/);
});
test("a rule the business set in its own gate holds there too, and lets the rest through", async () => {
  const b = business(), product = { id: "kiln", name: "Kiln", description: "A small kiln" }, by = { actor: "agent", actor_id: "products-agent", via: "program" };
  const free = await b.send("purpose/product/kiln", product, by);
  assert.equal(free.ok, true, free.error);
  const file = (free.result as { written: string }).written.replace("shared://", "");
  b.put("naive.config.json", { gate: { rules: [{ id: "mine", routes: ["product/[id]"], then: "draft" }] } });
  const r = await b.send("purpose/product/kiln", { ...product, name: "Another name" }, by);
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /a person writes it there/);
  assert.equal(b.there(file)?.["name"], "Kiln");
});
