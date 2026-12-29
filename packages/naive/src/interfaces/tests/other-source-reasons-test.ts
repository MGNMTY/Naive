// What holds an agent's write in another source is named as it is at home (EE-054, EE-264, EE-749). The real router, on a
// business that keeps its products and version scopes in another folder, where a write lands at once: an open decision
// that fails closed holds the record it decides, committing a version is a person's, the judge's low score holds a write
// a confidence rule covers, and what a role may do, a worker and a signing key are never an agent's to write there. Each
// refusal names its own reason, nothing is written, and the same write goes through when a person makes it. An answer a
// person gives while an agent rewords the question is never written over.
//
//   node packages/naive/src/interfaces/tests/other-source-reasons-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { theRouter } from "../../core/effect/router-port.ts";
import { runPromise } from "../../core/effect/run.ts";
import type { Answer } from "../../router/router.ts";
await import("../../router/router.ts");
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);

const folders: string[] = [];
after(() => { for (const f of folders) rmSync(f, { recursive: true, force: true }); });
const agentOf = (id: string) => ({ actor: "agent", actor_id: id });
const agent = agentOf("products-agent"), maya = { actor: "person", actor_id: "maya" };
const KILN = { id: "kiln", name: "Kiln", description: "A small kiln" };
const CUT = { id: "1-0-0", version: "1.0.0", product: "kiln", vision: { statement: "One kiln, ready to fire." }, includes: [{ kind: "capability", id: "firing" }], status: "proposed" };

const business = (records: Record<string, string>) => {
  const ws = mkdtempSync(join(tmpdir(), "other-source-reasons-")), dir = join(ws, "ventures/acme");
  folders.push(ws);
  const put = (f: string, v: unknown): void => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "discovery", owner: "self", status: "active", layers: {} });
  put("people/people.json", { people: [{ id: "maya", name: "Maya" }] });
  mkdirSync(join(ws, "shared"), { recursive: true });
  put("knowledge/sources.json", { sources: [{ id: "shared", connector: "filesystem", root: "../../shared", writes: "direct" }], records });
  return {
    put,
    write: async (route: string, input: object, by: object): Promise<Answer> => (await runPromise(theRouter()!({ venture: "acme", workspace: ws, route, action: "write", input, ...by }))) as Answer,
    lock: (written: string) => {
      const f = join(ws, "shared", written.replace("shared://", "")), name = `.${basename(f)}.lock`;
      writeFileSync(join(dirname(f), name), String(process.pid));
      // A writer that waits keeps its own claim beside the lock, named after it.
      return { wanted: () => readdirSync(dirname(f)).some((n) => n.startsWith(`${name}.`)), release: () => rmSync(join(dirname(f), name)) };
    },
    store: (written: string, v: unknown): void => writeFileSync(join(ws, "shared", written.replace("shared://", "")), JSON.stringify(v)),
    there: (written: string): Record<string, unknown> | null => { const f = join(ws, "shared", written.replace("shared://", "")); return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) as Record<string, unknown> : null; },
  };
};
const written = (r: Answer): string => { assert.equal(r.ok, true, r.error); return (r.result as { written: string }).written; };

test("an open decision that fails closed holds the record it decides, and the refusal names the decision", async () => {
  const b = business({ product: "shared" }), at = written(await b.write("purpose/product/kiln", KILN, agent));
  b.put("decisions/kiln-name.decision.json", { id: "kiln-name", question: "What is the kiln called?", status: "open", boundary: "fail-closed", decides: { record: "product", path: "product/kiln.json" }, provenance: { drafted_by: { kind: "agent", id: "strategy-agent" } } });
  const r = await b.write("purpose/product/kiln", { ...KILN, name: "Forge" }, agent);
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /decision kiln-name (waits on|is open and fails closed).*a person writes it there/s);
  assert.equal(b.there(at)?.["name"], "Kiln");
  written(await b.write("purpose/product/kiln", { ...KILN, name: "Forge" }, maya));
  assert.equal(b.there(at)?.["name"], "Forge");
});

test("an agent proposes a version there and does not commit it, and the refusal says whose act that is", async () => {
  const b = business({ "version-scope": "shared" });
  b.put("naive.config.json", { prerequisites: { off: true } });
  const at = written(await b.write("purpose/product/versions/1-0-0", CUT, maya));
  written(await b.write("purpose/product/versions/1-0-0", { ...CUT, vision: { statement: "One kiln, ready to fire today." } }, agent));
  const r = await b.write("purpose/product/versions/1-0-0", { ...CUT, status: "committed", committed_by: "maya", committed_at: "2026-12-26T00:00:00Z" }, agent);
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /only a person commits what a version ships.*a person writes it there/s);
  assert.equal(b.there(at)?.["status"], "proposed");
});

test("the judge's low score holds an agent's write there, whatever number the agent gave", async () => {
  const b = business({ "validation-solution": "shared" }), judge = join(mkdtempSync(join(tmpdir(), "judge-")), "judge.mjs");
  folders.push(dirname(judge));
  const scores = (satisfies: number): void => writeFileSync(judge, `let s=""; for await (const c of process.stdin) s+=c; console.log(JSON.stringify({ model: "stand-in", answers: { satisfies: { noul: ${satisfies} }, unsupported: { noul: 0.05 } } }));`);
  b.put("naive.config.json", { judge: { send: true, set_by: { person: "Maya", at: "2026-12-26T00:00:00Z" } }, prerequisites: { set_by: { person: "Maya", at: "2026-12-26T00:00:00Z" }, workflows: { "strategy/1.1.2": { off: ["meeting strategy/1.1.1", "strategy/pre-registration"] } } } });
  const solution = (statement: string) => ({ venture: "acme", statement, alternatives: ["a receptionist"], evidence: [] }), by = { actor: "agent", actor_id: "strategy-agent" };
  process.env.NAIVE_JUDGE_CMD = `node ${judge}`;
  try {
    scores(0.95);
    const at = written(await b.write("validation/solution", solution("One kiln that fires twice a day"), { ...by, provenance: { confidence: 0.1 } }));
    scores(0.2);
    for (const confidence of [0.95, undefined]) {
      const r = await b.write("validation/solution", solution("Something else"), { ...by, provenance: confidence === undefined ? {} : { confidence } });
      assert.equal(r.ok, false);
      assert.match(r.error ?? "", /a person writes it there/);
      assert.equal(b.there(at)?.["statement"], "One kiln that fires twice a day");
    }
  } finally { Reflect.deleteProperty(process.env, "NAIVE_JUDGE_CMD"); }
});

test("what a role may write is not an agent's to say there", async () => {
  const b = business({ permission: "shared" }), route = "it/permissions/finance-agent";
  const asked = { id: "finance-agent", role: "finance-agent", status: "drafted", writes: ["finance/*"] };
  for (const input of [asked, { ...asked, status: "active", activated_by: "maya", activated_at: "2026-12-26T00:00:00Z" }]) {
    const r = await b.write(route, input, { actor: "agent", actor_id: "it-agent" });
    assert.equal(r.ok, false);
    assert.match(r.error ?? "", /an agent's permission is checked only in the business's own folder.*a person writes it there/s);
    assert.equal(b.there("it/permissions/finance-agent.json"), null);
  }
});

test("an answer Maya gives while an agent's rewording waits to be written is never written over", async () => {
  const open = { id: "price", question: "What price?", status: "open", provenance: { drafted_by: { kind: "agent", id: "strategy-agent" } } };
  const answer = { ...open, status: "decided", answer: "$20", provenance: { ...open.provenance, approved_by: "maya", approved_at: "2026-12-26T00:00:00Z", phase: "discovery" } };
  const b = business({ "decision-record": "shared" }), at = written(await b.write("decisions/price", open, maya));
  // The agent's write reads the open question, then waits for the lock the source holds around its compare. Her answer
  // lands while it waits, which is the last moment one can.
  const lock = b.lock(at);
  let ended = false;
  const rewording = b.write("decisions/price", { ...open, question: "What monthly price?" }, agentOf("strategy-agent")).finally(() => { ended = true; });
  while (!ended && !lock.wanted()) await new Promise((next) => setImmediate(next));
  assert.equal(ended, false, "the write takes the source's lock, which only a write that compares does");
  b.store(at, answer);
  lock.release();
  const refused = await rewording;
  assert.equal(refused.ok, false, "the rewording was judged from the open question, so it is refused");
  assert.doesNotMatch(String(refused.error), /locked by another writer/);
  assert.deepEqual([b.there(at)?.["status"], b.there(at)?.["answer"]], ["decided", "$20"]);
});
