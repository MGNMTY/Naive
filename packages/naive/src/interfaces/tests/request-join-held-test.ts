// One request per missing record (EE-345, model ImportRequest.tla, OneRequest), when the business's own gate holds
// requests as drafts for a person: a second element's ask joins the one that waits, as it joins one that landed, so
// the person reads one request that says who asked first, for what, and who joined.
//
//   node packages/naive/src/interfaces/tests/request-join-held-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { theRouter } from "../../core/effect/router-port.ts";
import { runPromise } from "../../core/effect/run.ts";
import type { Request } from "../../records/types/request.record.ts";
import type { Answer } from "../../router/router.ts";
await import("../../router/router.ts");
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);

const HELD = "_drafts/operations__requests__permit.json.draft", LIVE = "operations/requests/permit.json";
const business = (gate: object = {}) => {
  const ws = mkdtempSync(join(tmpdir(), "held-request-")), dir = join(ws, "ventures/kiln");
  const put = (file: string, v: object): void => { mkdirSync(dirname(join(dir, file)), { recursive: true }); writeFileSync(join(dir, file), JSON.stringify(v)); };
  const read = (file: string) => (existsSync(join(dir, file)) ? JSON.parse(readFileSync(join(dir, file), "utf8")) as Request : null);
  put("venture.json", { id: "kiln", name: "Kiln", parent: null, phase: "discovery", owner: "self", status: "active", layers: {} });
  put("people/people.json", { people: [{ id: "maya", name: "Maya" }] });
  put("naive.config.json", { gate: { rules: [{ id: "hold", routes: ["operations/requests/[id]"], then: "draft" }], ...gate } });
  const send = async (o: object, by: object): Promise<Answer> => (await runPromise(theRouter()!({ venture: "kiln", workspace: ws, route: "operations/requests/permit", action: "write",
    input: { id: "permit", wants: "obligation", about: "A fire marshal's permit", from: "1.1.1.5", basis: ["industries/primary"], status: "requested", ...o }, ...by }))) as Answer;
  return { put, held: () => read(HELD), live: () => read(LIVE), drafts: () => readdirSync(join(dir, "_drafts")).filter((f) => !f.endsWith(".gate")),
    ask: (o: object = {}) => send(o, { actor: "agent", actor_id: "strategy-agent" }),
    accept: () => send(read(HELD) ?? {}, { actor: "person", actor_id: "maya", provenance: { activity: "accept", derived_from: [HELD], agent: { id: "maya" } } }) };
};
const SECOND = { from: "1.1.1.10", about: "Something else entirely", basis: ["industries/kilns"] };
const words = (r: Request | null) => [r?.from, r?.about, r?.basis];
const JOINED = ["1.1.1.5", "A fire marshal's permit", ["industries/primary", "industries/kilns", "1.1.1.10"]];

test("OneRequest: a second ask joins the request that waits for a person, which keeps who asked and for what", async () => {
  const b = business();
  assert.equal((await b.ask()).ok, true);
  assert.equal((await b.ask(SECOND)).ok, true);
  assert.equal(b.live(), null);
  assert.deepEqual(words(b.held()), JOINED);
});
test("the joined request is the one the person accepts", async () => {
  const b = business();
  await b.ask();
  await b.ask(SECOND);
  const r = await b.accept();
  assert.equal(r.ok, true, r.error);
  assert.deepEqual(words(b.live()), JOINED);
});
test("a business that keeps rival drafts side by side still gets one request, not two to choose from", async () => {
  const b = business({ variants: true });
  await b.ask();
  await b.ask(SECOND);
  assert.deepEqual(b.drafts(), [HELD.replace("_drafts/", "")]);
  assert.deepEqual(words(b.held()), JOINED);
});
test("an ask for another record type under the id that waits is refused, and the first stands", async () => {
  const b = business();
  await b.ask();
  const r = await b.ask({ ...SECOND, wants: "risk" });
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /permit already asks for obligation/);
  assert.deepEqual(words(b.held()), ["1.1.1.5", "A fire marshal's permit", ["industries/primary"]]);
});
test("a third ask joins too, beside the request that landed and what already waits on it", async () => {
  const b = business();
  await b.ask();
  await b.accept();
  await b.ask(SECOND);
  await b.ask({ from: "11.1.1", basis: ["laws/fire"] });
  assert.deepEqual(words(b.live()), ["1.1.1.5", "A fire marshal's permit", ["industries/primary"]]);
  assert.deepEqual(words(b.held()), ["1.1.1.5", "A fire marshal's permit", ["industries/primary", "industries/kilns", "1.1.1.10", "laws/fire", "11.1.1"]]);
});
test("an ask that is not held lands alone: words no person accepted do not land with it", async () => {
  const b = business();
  await b.ask();
  b.put("naive.config.json", {});
  assert.equal((await b.ask(SECOND)).ok, true);
  assert.deepEqual(words(b.live()), ["1.1.1.10", "Something else entirely", ["industries/kilns"]]);
});
