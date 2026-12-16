// Strategy 1.1.1 on an in-memory business, for the failure modes of B16 5.2 that change the program (EE-345). Each test
// is one property of docs/master/models/failure-modes-1-1-1: a market with no competitor reaches met graded lower once a
// person approves the searches (NoneFound, EventuallyMet and NoneMetGradedLower), and never before (NoneMetOnlyApproved).
import { test } from "node:test";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { MemoryFs, VentureFs } from "../../../core/effect/fs.ts";
import { ModelFake } from "../../../core/effect/model.ts";
import { useRouter, type RouterArgs } from "../../../core/effect/router-port.ts";
import { process as programFor } from "../../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "../../../engine/program/run.ts";
import { NONE_FOUND, program as full, prompts } from "./p1-1-1.ts";

const DIR = `${tmpdir()}/naive-p1-1-1-test`;
/** 1.1.1.1 alone, with one try, so a failed check waits on a person at once. */
const program = programFor(full.element, { maxTries: 1, activities: { "1.1.1.1": full.activities["1.1.1.1"]! } });

const FOLDERS: Record<string, string> = { "purpose/competitor": "competitors", "validation/research-syntheses": "validation/research-syntheses" };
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

const run = async (answers: Record<string, string>, then: (_t: RunTrace) => WaitAnswer | null) => {
  const calls: RouterArgs[] = [];
  useRouter(door(calls));
  const rt = ManagedRuntime.make(programLayer(program, DIR, { fs: MemoryFs(inputs), model: model(answers) }, layerMemory));
  try {
    const traces: RunTrace[] = [await rt.runPromise(runProgram(program, DIR))];
    for (let next = then(traces.at(-1)!); next; next = then(traces.at(-1)!)) traces.push(await rt.runPromise(runProgram(program, DIR, { answer: next })));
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
