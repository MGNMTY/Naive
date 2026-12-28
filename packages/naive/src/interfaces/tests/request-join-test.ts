// One request per missing record (B8 sections 4.1 and 7.1, EE-345, model ImportRequest.tla, OneRequest), through the real
// router on a business on disk: a second element's ask under an id already asked for joins the first, which keeps who
// asked and for what, and `basis` names who joined. A joined finding is still never silent (ObligationRequest.tla,
// NamedNeverSilent): the second element's own exit check counts the request it joined.
//
//   node packages/naive/src/interfaces/tests/request-join-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { asProgramRun } from "../../core/effect/program-run.ts";
import { theRouter } from "../../core/effect/router-port.ts";
import { runPromise } from "../../core/effect/run.ts";
import { importRecord } from "../../engine/program/import.ts";
import { process as programFor } from "../../engine/program/program.ts";
import { programLayer, runProgram } from "../../engine/program/run.ts";
import { program as full, prompts } from "../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program.ts";
import type { Request } from "../../records/types/request.record.ts";
import { ValidationProblem } from "../../records/types/validation-problem.record.ts";
import type { Answer } from "../../router/router.ts";
await import("../../router/router.ts");
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);

const business = () => {
  const ws = mkdtempSync(join(tmpdir(), "one-request-")), dir = join(ws, "ventures/kiln"), at = join(dir, "operations/requests");
  const put = (file: string, value: object) => { mkdirSync(dirname(join(dir, file)), { recursive: true }); writeFileSync(join(dir, file), JSON.stringify(value)); };
  put("venture.json", { id: "kiln", name: "Kiln", parent: null, phase: "discovery", owner: "self", status: "active", layers: {} });
  const send = async (file: string, o: object, by: object): Promise<Answer> => (await runPromise(theRouter()!({ venture: "kiln", workspace: ws, route: `operations/requests/${file}`, action: "write", input: { id: file, wants: "obligation", about: "A fire marshal's permit", from: "1.1.1.5", basis: ["industries/primary"], status: "requested", ...o }, actor: "agent", ...by }))) as Answer;
  const asRun = (run: string) => asProgramRun({ actor: "agent", actor_id: "program:1.1.1" }, { run, task: "1.1.1.5.N2" });
  return {
    dir, put,
    ask: async (file: string, o: object, run = "run-1") => (await send(file, o, asRun(run))).ok,
    answer: (file: string, o: object, run = "run-1") => send(file, o, asRun(run)),
    person: (file: string, o: object) => send(file, o, { actor: "person", actor_id: "maya" }),
    agent: (file: string, o: object) => send(file, o, { actor_id: "strategy-agent" }),
    stored: () => readdirSync(at).sort().map((f) => ({ file: f, ...JSON.parse(readFileSync(join(at, f), "utf8")) as Request })),
  };
};

test("OneRequest: a second element's ask under the same id joins the first, which keeps who asked and for what", async () => {
  const b = business();
  assert.ok(await b.ask("permit", {}));
  await b.ask("permit", { from: "1.1.1.10", about: "Something else entirely" });
  assert.equal(b.stored().length, 1);
  assert.deepEqual([b.stored()[0]!.from, b.stored()[0]!.about], ["1.1.1.5", "A fire marshal's permit"]);
});
test("OneRequest: a request's id is its file name", async () => {
  const b = business();
  const ok = await b.ask("one", { id: "another" });
  assert.equal(ok, false);
});
test("a joined request names the second element and its run in basis, beside what each was raised from", async () => {
  const b = business();
  await b.ask("permit", { raised: "2026-12-16" });
  assert.equal(await b.ask("permit", { from: "1.1.1.10", basis: ["industries/kilns"], raised: "2026-12-20" }, "run-2"), true);
  assert.deepEqual(b.stored(), [{ file: "permit.json", id: "permit", wants: "obligation", about: "A fire marshal's permit", from: "1.1.1.5", basis: ["industries/primary", "industries/kilns", "1.1.1.10@run-2"], raised: "2026-12-16", status: "requested" }]);
  await b.ask("permit", { from: "1.1.1.10", basis: ["industries/kilns"] }, "run-3");
  assert.deepEqual(b.stored()[0]!.basis, ["industries/primary", "industries/kilns", "1.1.1.10@run-2"], "asking again adds nothing");
});
test("the element that asked first asks again: its words stay and what it now rests on is added", async () => {
  const b = business();
  await b.ask("permit", {});
  await b.ask("permit", { about: "The same permit in other words", basis: ["industries/kilns"] }, "run-2");
  assert.deepEqual([b.stored()[0]!.about, b.stored()[0]!.basis], ["A fire marshal's permit", ["industries/primary", "industries/kilns"]]);
});
test("an agent outside a run joins the same way, named by its element", async () => {
  const b = business();
  await b.ask("permit", {});
  assert.equal((await b.agent("permit", { from: "11.1.1", about: "Another view of it" })).ok, true);
  assert.deepEqual([b.stored()[0]!.from, b.stored()[0]!.about, b.stored()[0]!.basis], ["1.1.1.5", "A fire marshal's permit", ["industries/primary", "11.1.1"]]);
});
test("two asks at once leave one request in the words of one of them, and neither is written over the other", async () => {
  const b = business();
  const asks = [{ from: "1.1.1.5", about: "Asked first" }, { from: "1.1.1.10", about: "Asked second" }];
  const said = await Promise.all(asks.map((o, n) => b.answer("permit", o, `run-${n}`)));
  assert.equal(b.stored().length, 1);
  const kept = b.stored()[0]!, first = asks.findIndex((o) => o.from === kept.from), other = 1 - first;
  assert.equal(kept.about, asks[first]!.about);
  assert.equal(said[first]!.ok, true);
  if (said[other]!.ok) assert.ok(kept.basis?.includes(`${asks[other]!.from}@run-${other}`), "an ask that was taken is named");
  else assert.match(said[other]!.error ?? "", /changed while this was being checked/);
});
test("an ask for another record type under a taken id is another missing record: refused, and the first stands", async () => {
  const b = business();
  await b.ask("permit", {});
  const was = b.stored(), r = await b.answer("permit", { from: "1.1.1.10", wants: "risk" });
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /permit already asks for obligation/);
  assert.deepEqual(b.stored(), was);
});
test("an ask that is not a whole request is refused by the schema, and is not joined", async () => {
  const b = business();
  await b.ask("permit", {});
  const was = b.stored(), r = await b.answer("permit", { from: "1.1.1.10", about: undefined });
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /does not match .*request\.schema\.json/);
  assert.deepEqual(b.stored(), was);
});
test("a person's edit of an open request's wording is an edit, not a second ask", async () => {
  const b = business();
  await b.ask("permit", {});
  assert.equal((await b.person("permit", { about: "The fire marshal's permit for a kiln at home" })).ok, true);
  assert.equal(b.stored()[0]!.about, "The fire marshal's permit for a kiln at home");
});
for (const status of ["approved", "rejected", "withdrawn"] as const) test(`a second ask on a ${status} request is refused, so an answer is never reopened`, async () => {
  const b = business();
  await b.ask("permit", {});
  assert.equal((await b.person("permit", { status })).ok, true);
  const was = b.stored();
  const r = await b.answer("permit", { from: "1.1.1.10" });
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", new RegExp(`permit is ${status}: a request does not go from ${status} to requested`));
  assert.deepEqual(b.stored(), was);
});
test("importRecord's own join goes through the door and names both importers", async () => {
  const b = business();
  for (const importer of [{ element: "1.1.1", run: "r1" }, { element: "1.2.1", run: "r2" }])
    await runPromise(Effect.result(importRecord(b.dir, ValidationProblem, importer, { required: true, today: "2026-12-21" })));
  assert.deepEqual(b.stored().map((r) => [r.id, r.from, r.basis]), [["wants-validation-problem", "1.1.1", ["1.1.1@r1", "1.2.1@r2"]]]);
});

// 1.1.1.10 alone, open at once, with one try, so an unmet check waits on a person at once.
const program = programFor(full.element, { maxTries: 1, activities: { "1.1.1.10": { ...full.activities["1.1.1.10"]!, entry: { says: "always", reads: [], holds: () => true } } } });
test("NamedNeverSilent: a run whose finding was already asked for by another element joins that request and its exit check is met", async () => {
  const b = business();
  const industry = { venture: "kiln", id: "primary", name: "Pottery instruction", cells: { threat_of_entrants: { status: "estimated", value: "medium", valid_from: "2026-12-16", note: "A rival's mark covers the word Kilnshare" } } };
  b.put("industries/primary.json", industry);
  await b.ask("kilnshare-mark", { from: "11.1.1", wants: "risk", about: "Kilnshare's owner may object", basis: ["competitors/kilnshare"] });
  const raised = [{ id: "kilnshare-mark", wants: "risk", about: "The mark Kilnshare", from: "1.1.1.10", basis: ["industries/primary"], status: "requested" }];
  const says: Record<string, string> = { intellectualProperty: JSON.stringify(industry), raiseInfringements: JSON.stringify(raised), namesInfringement: "yes" };
  const model = ModelFake((ask) => {
    const hit = Object.values(prompts).find((p) => (ask.messages[0]?.content ?? "").startsWith(p.text));
    return { text: says[hit?.id ?? ""] ?? "[]", calls: [], usage: null, model: "fake" };
  });
  const rt = ManagedRuntime.make(programLayer(program, b.dir, { model }, layerMemory));
  try {
    const t = await rt.runPromise(runProgram(program, b.dir));
    assert.deepEqual(b.stored().map((r) => [r.id, r.from, r.about, r.basis]), [["kilnshare-mark", "11.1.1", "Kilnshare's owner may object", ["competitors/kilnshare", "industries/primary", `1.1.1.10@${t.run}`]]]);
    assert.equal(t.outcome, "done", JSON.stringify(t.lines, null, 1));
  } finally { await rt.dispose(); }
});
