// Strategy 1.1.5 run on an in-memory business (B15): what a person is asked about, and what the run writes. A person task
// settles every deal it asks about with one answer, so the run asks about one deal to pursue and never offers two at once.
import { test } from "node:test";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { MemoryFs, VentureFs } from "../../../../core/effect/fs.ts";
import { ModelFake } from "../../../../core/effect/model.ts";
import { useRouter, type RouterArgs } from "../../../../core/effect/router-port.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "../../../../engine/program/run.ts";
import { SourceReaderFake } from "../../../../engine/program/sources.ts";
import { program, prompts } from "./program.ts";

const DIR = `${tmpdir()}/naive-p1-1-5-test`;
/** A door that writes each record where its route's files are, and remembers every call. */
const door = (calls: RouterArgs[]) => (args: RouterArgs) => Effect.gen(function* () {
  calls.push(args);
  yield* (yield* VentureFs).writeText(`${DIR}/${args.route}.json`, JSON.stringify(args.input));
  return { ok: true };
});

const goal = { id: "one-studio", statement: "Run one studio that pays for itself", kind: "venture" };
const files = {
  [`${DIR}/strategy/goals/one-studio.json`]: JSON.stringify(goal),
  [`${DIR}/strategy/constraints.json`]: JSON.stringify({ must_not: [{ id: "no-debt", statement: "Never borrow to buy", why: "One bad winter would close us" }] }),
  [`${DIR}/governance/ownership.json`]: JSON.stringify({ updated: "2026-12-01", unit: "units", classes: [], holders: [], grants: [] }),
};
const deal = (id: string, kind: string) => ({ id, name: id, status: "proposed", kind, side: "seller", structure: "asset-purchase", target: `What ${id} moves` });
const asked = (d: object, finding?: string) => ({ ...d, diligence: [{ area: "financial", question: "Does it serve a goal?", ...(finding ? { finding } : {}) }], conditions: [] });
const sale = deal("sell-studio", "divestiture"), buy = deal("buy-supplier", "acquisition");

/** A model that drafts the given deals and answers each judge by the deal it reads: the judge of its kind says fits or unfit. */
const model = (drafts: readonly { readonly id: string, readonly kind: string }[], fits: readonly string[], finding: string | undefined) => ModelFake((ask) => {
  const said = ask.messages[0]?.content ?? "";
  const say = (text: string) => ({ text, calls: [], usage: null, model: "fake" });
  if (said.startsWith(prompts.identifyDeals.text)) return say(JSON.stringify(drafts));
  if (said.startsWith(prompts.investigateDeals.text)) return say(JSON.stringify(drafts.map((d) => asked(d, finding))));
  const kind = said.startsWith(prompts.acquisitionFits.text) ? "acquisition" : said.startsWith(prompts.divestitureFits.text) ? "divestiture" : null;
  const read = drafts.find((d) => said.includes(`"id":"${d.id}"`));
  return say(read?.kind !== kind ? "other-kind" : fits.includes(read?.id ?? "") ? "fits" : "unfit");
});

const run = async (drafts: Parameters<typeof model>[0], fits: readonly string[], then: (_t: RunTrace) => WaitAnswer | null, finding: string | undefined = "It lost money for three years") => {
  const calls: RouterArgs[] = [];
  useRouter(door(calls));
  const rt = ManagedRuntime.make(programLayer(program, DIR, { fs: MemoryFs(files), model: model(drafts, fits, finding) }, layerMemory, SourceReaderFake({})));
  try {
    const traces: RunTrace[] = [await rt.runPromise(runProgram(program, DIR))];
    for (let next = then(traces.at(-1)!); next; next = then(traces.at(-1)!)) traces.push(await rt.runPromise(runProgram(program, DIR, { answer: next })));
    return { last: traces.at(-1)!, calls };
  } finally { await rt.dispose(); }
};
/** Answers each person task from the map and stops at any other wait. */
const answers = (by: Record<string, "confirm" | "reject">) => (t: RunTrace): WaitAnswer | null => {
  const answer = t.waitsOn === undefined ? undefined : by[t.waitsOn];
  return answer === undefined ? null : { run: t.run!, wait: t.waitsOn!, answer, by: "maya" };
};
const written = (calls: readonly RouterArgs[], actor: "person" | "agent") => calls.filter((c) => c.actor === actor).map((c) => [c.route, (c.input as { status?: string }).status]);

test("one deal fits: a person pursues it and cancels the other, and Finance is asked once, about the deal that goes ahead", async () => {
  const { last, calls } = await run([sale, buy], ["sell-studio"], answers({ "confirm/1.1.5.3.N1/1": "confirm", "confirm/1.1.5.3.N2/1": "confirm" }));
  assert.equal(last.outcome, "done", last.why);
  assert.deepEqual(written(calls, "person"), [["strategy/corporate-transactions/sell-studio", "active"], ["strategy/corporate-transactions/buy-supplier", "cancelled"]]);
  const requests = calls.filter((c) => c.route.startsWith("operations/requests/"));
  assert.equal(requests.length, 1);
  const { wants, from, basis } = requests[0]!.input as { wants: string, from: string, basis: readonly string[] };
  assert.deepEqual({ wants, from, basis }, { wants: "ownership", from: "1.1.5.3", basis: ["strategy/corporate-transactions/sell-studio"] });
  assert.ok(written(calls, "agent").every(([, status]) => status === "proposed" || status === "requested"), "a model settled a deal");
});

test("a person who pursues none cancels every deal, and nobody is asked to carry one out", async () => {
  const { last, calls } = await run([sale], ["sell-studio"], answers({ "confirm/1.1.5.3.N1/1": "reject", "confirm/1.1.5.3.N2/1": "confirm" }));
  assert.equal(last.outcome, "done", last.why);
  assert.deepEqual(written(calls, "person"), [["strategy/corporate-transactions/sell-studio", "cancelled"]]);
  assert.ok(!calls.some((c) => c.route.startsWith("operations/requests/")));
});

test("two deals fit: a person is never asked to pursue both at once, and the run waits until they settle them", async () => {
  const { last, calls } = await run([sale, buy], ["sell-studio", "buy-supplier"], answers({ "confirm/1.1.5.3.N2/1": "reject" }));
  assert.equal(last.waitsOn, "end-or-retry/1.1.5.3/1");
  assert.ok(!last.lines.some((l) => l.wait?.startsWith("confirm/1.1.5.3.N1")), "the pursue task asked about two deals");
  assert.ok(last.lines.some((l) => l.state === "unmet" && /nobody has decided on buy-supplier, sell-studio/.test(l.note)));
  assert.deepEqual(written(calls, "person"), []);
});

test("the only deal left is put to the person even when the judge says it does not fit, because only a person decides", async () => {
  const { last } = await run([sale], [], () => null);
  assert.equal(last.waitsOn, "confirm/1.1.5.3.N1/1");
});

test("a question no record answers keeps the deal from a person's decision until someone finds it out", async () => {
  const { last } = await run([sale], ["sell-studio"], () => null, "");
  assert.equal(last.waitsOn, "end-or-retry/1.1.5.2/1");
  assert.ok(last.lines.some((l) => l.state === "unmet" && /no finding for "Does it serve a goal\?"/.test(l.note)));
});
