// A strategy document waits for the test plan wherever it is kept (EE-700). The real router, on a business whose source
// map keeps its strategy documents in another folder, where a write lands at once: before there is a test plan an agent's
// document and a person's are refused with nothing written, a person may still make one live by saying why, and the plan
// counts where the business keeps it, at home or in that other source. A source that takes a write as a pull request
// holds it itself, so nothing is refused there. Every value is a test value.
//
//   node packages/naive/src/interfaces/tests/strategy-in-another-source-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { entries } from "../../core/provenance.ts";
import { theRouter } from "../../core/effect/router-port.ts";
import { runPromise } from "../../core/effect/run.ts";
import type { Answer } from "../../router/router.ts";
import type { Connector } from "../../store/connectors/contract.ts";
import { registerConnector } from "../../store/connectors/index.ts";
await import("../../router/router.ts");
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);

const made: string[] = [];
after(() => { for (const ws of made) rmSync(ws, { recursive: true, force: true }); });

/** A stand-in for a source that takes a write as a pull request, such as GitHub: what is written there waits, and nothing is merged. This file is its module. */
export const connect = (): Connector => ({
  id: "test-pull-requests", writes: "pull-request", list: async () => [], read: async () => null, version: async () => null, search: async () => [],
  write: async (path) => ({ path, version: "0".repeat(40), pull_request: { url: "https://example.com/pull/1", branch: "test" } }),
});
registerConnector("test-pull-requests", { module: import.meta.filename, writes: ["pull-request"] });

const DOCUMENTS = ["vision", "mission", "swot", "strategic-initiative"];
/** A business that keeps these record types in another folder beside it. */
const business = (kept: readonly string[], source: object = { connector: "filesystem", writes: "direct" }) => {
  const ws = mkdtempSync(join(tmpdir(), "strategy-source-")), dir = join(ws, "ventures/acme");
  made.push(ws);
  const put = (f: string, v: unknown): void => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(v)); };
  put(join(dir, "venture.json"), { id: "acme", name: "TEST business", type: "software-startup", parent: null, phase: "discovery", owner: "self", status: "active", layers: {}, departments: ["strategy"] });
  put(join(dir, "people/people.json"), { people: [{ id: "maya", name: "Maya" }] });
  mkdirSync(join(ws, "shared"), { recursive: true });
  put(join(dir, "knowledge/sources.json"), { sources: [{ id: "shared", root: "../../shared", ...source }], records: Object.fromEntries(kept.map((t) => [t, "shared"])) });
  return {
    dir,
    there: (f: string): boolean => existsSync(join(ws, "shared", f)),
    text: (f: string): string => readFileSync(join(ws, "shared", f), "utf8"),
    send: async (route: string, input: object, by: object): Promise<Answer> => (await runPromise(theRouter()!({ venture: "acme", workspace: ws, route, action: "write", input, ...by }))) as Answer,
  };
};
const agent = { actor: "agent", actor_id: "strategy-agent", provenance: { confidence: 1 } }, maya = { actor: "person", actor_id: "maya" };
const plan = {
  id: "first", status: "draft",
  thesis: { statement: "TEST thesis", falsified_if: "TEST result" },
  assumptions: [{ id: "a", statement: "TEST assumption", criticality: "high", uncertainty: "high", measures: ["m"] }],
  method: { who: "TEST people", how_many: 1, recruitment: "TEST", asked_or_observed: "TEST" },
  measures: [{ id: "m", statement: "TEST measure", threshold: { operator: ">=", value: 1, unit: "TEST", set_by: "TEST person" }, judged_by: "2027-01-31" }],
  exclusions: [{ statement: "TEST", why: "TEST" }],
  on_pass: { action: "persevere", what: "TEST" }, on_fail: { action: "pivot", what: "TEST" },
};
const swot = { strengths: [] }, mission = { statement: "TEST mission" };

test("an agent's document is refused there before the test plan, and nothing is written", async () => {
  const b = business(DOCUMENTS), r = await b.send("strategy/swot", swot, agent);
  assert.equal(b.there("strategy/swot.json"), false);
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /shared.*test plan is missing.*a person writes it there/s);
});
test("a person's document is refused there before the test plan too, and the refusal says how to go on", async () => {
  const b = business(DOCUMENTS), r = await b.send("strategy/mission", mission, maya);
  assert.equal(b.there("strategy/mission.json"), false);
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /test plan is missing.*--override/s);
});
test("a person makes it live there anyway by saying why, and the reason is kept", async () => {
  const b = business(DOCUMENTS), r = await b.send("strategy/mission", mission, { ...maya, provenance: { override: { by: "Maya", why: "TEST reason" } } });
  assert.equal(r.ok, true, r.error);
  assert.match(b.text("strategy/mission.json"), /TEST mission/);
  assert.ok(entries(b.dir).some((l) => l.route === "strategy/mission" && l.override?.by === "Maya" && l.override.why === "TEST reason"));
});
test("a document that is only proposed does not wait there, and making it active does", async () => {
  const b = business(DOCUMENTS), one = { id: "n", name: "TEST", serves: ["g"] };
  const proposed = await b.send("strategy/initiatives/n", { ...one, status: "proposed" }, maya);
  assert.equal(proposed.ok, true, proposed.error);
  const active = await b.send("strategy/initiatives/n", { ...one, status: "active" }, maya);
  assert.equal(active.ok, false);
  assert.match(active.error ?? "", /test plan is missing/);
});
for (const [where, kept] of [["at home", DOCUMENTS], ["in that source", [...DOCUMENTS, "pre-registration"]]] as const) test(`with the test plan kept ${where}, both land there`, async () => {
  const b = business(kept), planned = await b.send("strategy/pre-registration/first", plan, maya);
  assert.equal(planned.ok, true, planned.error);
  assert.equal(b.there("strategy/pre-registration/first.json"), kept !== DOCUMENTS);
  for (const [route, input, by] of [["strategy/swot", swot, agent], ["strategy/mission", mission, maya]] as const) {
    const r = await b.send(route, input, by);
    assert.equal(r.ok, true, r.error);
    assert.equal(b.there(`${route}.json`), true);
  }
});
test("a document kept at home goes live once the test plan is there in the other source", async () => {
  const b = business(["pre-registration"]);
  assert.match((await b.send("strategy/mission", mission, maya)).error ?? "", /test plan is missing/);
  assert.equal((await b.send("strategy/pre-registration/first", plan, maya)).ok, true);
  const r = await b.send("strategy/mission", mission, maya);
  assert.equal(r.ok, true, r.error);
});
test("a source that cannot be asked for the test plan does not count as having one", async () => {
  const b = business(["pre-registration"], { connector: "test-unknown", writes: "direct" }), r = await b.send("strategy/mission", mission, maya);
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /test plan.*shared/s);
});
test("a source that takes a write as a pull request holds it itself, so nothing is refused there", async () => {
  const b = business(DOCUMENTS, { connector: "test-pull-requests", writes: "pull-request" });
  for (const [route, input, by] of [["strategy/swot", swot, agent], ["strategy/mission", mission, maya]] as const) {
    const r = await b.send(route, input, by);
    assert.equal(r.ok, true, r.error);
    assert.equal(b.there(`${route}.json`), false);
  }
});
