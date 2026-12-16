// Strategy 1.1.1 on an in-memory business, for the failure modes of B16 5.2 that change the program (EE-345). Each test
// is one property of docs/master/models/failure-modes-1-1-1: a market with no competitor reaches met graded lower once a
// person approves the searches (NoneFound, EventuallyMet and NoneMetGradedLower), and never before (NoneMetOnlyApproved);
// an obligation or a possible infringement the judge says a cell names is never met without a request for the owner's
// record type (ObligationRequest, NamedNeverSilent).
import { test } from "node:test";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { MemoryFs, VentureFs } from "../../../core/effect/fs.ts";
import { ModelFake } from "../../../core/effect/model.ts";
import { useRouter, type RouterArgs } from "../../../core/effect/router-port.ts";
import { has, process as programFor, type Program } from "../../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "../../../engine/program/run.ts";
import { NONE_FOUND, program as full, prompts } from "./p1-1-1.ts";

const DIR = `${tmpdir()}/naive-p1-1-1-test`;
/** 1.1.1.1 alone, with one try, so a failed check waits on a person at once. */
const program = programFor(full.element, { maxTries: 1, activities: { "1.1.1.1": full.activities["1.1.1.1"]! } });

const FOLDERS: Record<string, string> = { "purpose/competitor": "competitors", "validation/research-syntheses": "validation/research-syntheses", industries: "industries", "operations/requests": "operations/requests" };
/** A door that writes each record where its route's files are, and remembers every call. */
const door = (calls: RouterArgs[]) => (args: RouterArgs) => Effect.gen(function* () {
  calls.push(args);
  const id = args.route.split("/").at(-1)!;
  const type = args.route.slice(0, -id.length - 1);
  yield* (yield* VentureFs).writeText(`${DIR}/${FOLDERS[type]}/${id}.json`, JSON.stringify(args.input));
  return { ok: true };
});

const synthesis = {
  id: NONE_FOUND, status: "in-review", question: "Who serves this customer with an offering that could replace ours?",
  searches: [{ query: "pottery kiln rental for apartments", where: "https://duckduckgo.com", on: "2026-12-16", results: 0 }],
  findings: [{ id: "none", statement: "No company rents kiln time to apartment potters in Dayton", confidence: "low" }],
  conclusion: "No competitor found", limitations: "Private studios that do not publish prices are not ruled out",
};
const acme = { id: "acme", name: "Acme", kind: "competitor", domain: "acme.example.com", offering: "An app", for: "Potters", sources: [{ url: "https://acme.example.com", read: "2026-12-16" }] };

/** A model that answers each of 1.1.1.1's prompts from one answer per prompt. */
const model = (answers: Record<string, string>) => ModelFake((ask) => {
  const said = ask.messages[0]?.content ?? "";
  const hit = Object.values(prompts).find((p) => said.startsWith(p.text));
  return hit && answers[hit.id] !== undefined ? { text: answers[hit.id]!, calls: [], usage: null, model: "fake" } : `no answer for ${said.slice(0, 40)}`;
});

const inputs = {
  [`${DIR}/foundation/problem.json`]: JSON.stringify({ id: "problem", statement: "Apartment potters have no kiln" }),
  [`${DIR}/foundation/icp/apartment-potters.json`]: JSON.stringify({ id: "icp", who: "Apartment potters" }),
};

const run = async (answers: Record<string, string>, then: (_t: RunTrace) => WaitAnswer | null, p: Program = program, files: Record<string, string> = inputs) => {
  const calls: RouterArgs[] = [];
  useRouter(door(calls));
  const rt = ManagedRuntime.make(programLayer(p, DIR, { fs: MemoryFs(files), model: model(answers) }, layerMemory));
  try {
    const traces: RunTrace[] = [await rt.runPromise(runProgram(p, DIR))];
    for (let next = then(traces.at(-1)!); next; next = then(traces.at(-1)!)) traces.push(await rt.runPromise(runProgram(p, DIR, { answer: next })));
    return { traces, calls };
  } finally { await rt.dispose(); }
};

test("no competitor found: the run waits on a person, and once they approve the searches 1.1.1.1 is met graded lower (E1)", async () => {
  let asked = 0;
  const { traces, calls } = await run({ identifyCompetitors: "[]", noneFound: JSON.stringify([synthesis]) },
    (t) => t.waitsOn?.startsWith("confirm/") && asked++ === 0 ? { wait: t.waitsOn, answer: "confirm", by: "maya" } : null);
  const [first, last] = [traces[0]!, traces.at(-1)!];
  assert.equal(first.outcome, "waiting");
  assert.equal(first.waitsOn, "confirm/1.1.1.1.N5/1");
  assert.match(first.why, /answer confirm or reject/);
  assert.equal(last.outcome, "done");
  assert.equal(last.grade, "lower");
  assert.match(last.lowered?.[0] ?? "", /^1\.1\.1\.1: no competitor was found/);
  const approved = calls.find((c) => c.actor === "person");
  assert.equal(approved?.actor_id, "maya", "the approval goes through the door as the person who gave it");
  assert.equal((approved?.input as { status?: string }).status, "approved");
});

test("a person who rejects the searches leaves 1.1.1.1 unmet, so a none found is never met unapproved (NoneMetOnlyApproved)", async () => {
  const { traces, calls } = await run({ identifyCompetitors: "[]", noneFound: JSON.stringify([synthesis]) },
    (t) => t.waitsOn?.startsWith("confirm/") ? { wait: t.waitsOn, answer: "reject", by: "maya" } : null);
  const last = traces.at(-1)!;
  assert.equal(last.waitsOn, "end-or-retry/1.1.1.1/1");
  assert.ok(last.lines.some((l) => l.state === "unmet" && /competitors-none-found is not approved by a person/.test(l.note)));
  assert.ok(!calls.some((c) => c.actor === "person"));
});

test("competitors found and cited: no one is asked about none found, and the grade stays full", async () => {
  const { traces } = await run({ identifyCompetitors: JSON.stringify([acme]), noneFound: "[]", claimsCited: "cited" }, () => null);
  const t = traces[0]!;
  assert.equal(t.outcome, "done");
  assert.equal(t.grade, "full");
  assert.ok(t.lines.some((l) => l.task === "1.1.1.1.N5" && /nothing of validation\/research-syntheses to confirm/.test(l.note)));
});

// 1.1.1.5 and 1.1.1.10 alone, each opening once the industry exists, with one try.
const gated = programFor(full.element, {
  maxTries: 1,
  activities: {
    "1.1.1.5": full.activities["1.1.1.5"]!,
    "1.1.1.10": { ...full.activities["1.1.1.10"]!, entry: has("industries") },
  },
});
const cell = (value: string, note: string) => ({ status: "estimated", value, valid_from: "2026-12-16", note });
const industry = { venture: "kiln", id: "primary", name: "Pottery instruction", cells: { regulation: cell("licensed", "A kiln needs a fire marshal's permit in Dayton"), threat_of_entrants: cell("medium", "A rival's mark covers the word Kilnshare") } };
const withIndustry = { ...inputs, [`${DIR}/industries/primary.json`]: JSON.stringify(industry) };
const asRequest = (id: string, wants: string, from: string) => JSON.stringify([{ id, wants, about: id, from, basis: ["industries/primary"], status: "requested" }]);
const cells = { regulation: JSON.stringify(industry), intellectualProperty: JSON.stringify(industry) };

test("a cell the judge says names an obligation is unmet while no request for obligation from 1.1.1.5 exists (E5, NamedNeverSilent)", async () => {
  const { traces } = await run({ ...cells, raiseObligations: "[]", namesObligation: "yes", raiseInfringements: "[]", namesInfringement: "no" }, () => null, gated, withIndustry);
  const t = traces[0]!;
  assert.equal(t.waitsOn, "end-or-retry/1.1.1.5/1");
  assert.ok(t.lines.some((l) => l.activity === "1.1.1.5" && l.state === "unmet" && /primary names an obligation and no request for obligation from 1\.1\.1\.5/.test(l.note)));
});

test("with the request raised, 1.1.1.5 is met, and a request for risk does the same for a possible infringement in 1.1.1.10 (E5, E7)", async () => {
  const { traces, calls } = await run({
    ...cells, raiseObligations: asRequest("fire-permit", "obligation", "1.1.1.5"), namesObligation: "yes",
    raiseInfringements: asRequest("kilnshare-mark", "risk", "1.1.1.10"), namesInfringement: "yes",
  }, () => null, gated, withIndustry);
  const t = traces[0]!;
  assert.equal(t.outcome, "done");
  assert.deepEqual(calls.filter((c) => c.route.startsWith("operations/requests/")).map((c) => c.route), ["operations/requests/fire-permit", "operations/requests/kilnshare-mark"]);
});

test("a request for the wrong record type does not cover the finding: the infringement still needs one for risk (E7)", async () => {
  const { traces } = await run({
    ...cells, raiseObligations: "[]", namesObligation: "no",
    raiseInfringements: asRequest("kilnshare-mark", "ip-asset", "1.1.1.10"), namesInfringement: "yes",
  }, () => null, gated, withIndustry);
  assert.equal(traces[0]!.waitsOn, "end-or-retry/1.1.1.10/1");
});
