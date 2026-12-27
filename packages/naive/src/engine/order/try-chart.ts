// Tries a chart for whoever drew it: says everything that is wrong with it, or takes one way through it and names each place.
// No step does anything: it gives back the words it is told to. A wait for a time takes half a second.
//
//   node packages/naive/src/engine/order/try-chart.ts <file.bpmn> [<place>[:<word>=<value>] | <step>!<reason>] ...
//     reply                a message or a person's answer comes there
//     read:read_as=no      the step, the message or the answer gives that word
//     send!no-address      the step is turned down, for that reason
//
// Exit 0: it reached an end. 1: Naive does not run the chart, or it still waits. 2: it could not be tried.
import { Console, Effect, Exit, Fiber, Layer, Schema } from "effect";
import { DurableDeferred, Workflow } from "effect/workflow";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { CannotRun, Refused } from "../../core/effect/errors.ts";
import { VentureFs } from "../../core/effect/fs.ts";
import { describe, runMain } from "../../core/effect/run.ts";
import { type Chart, readChart } from "./chart.ts";
import { Facts, heard, inOrder, type Steps, TurnedDown } from "./walk.ts";

const USAGE = "usage: node packages/naive/src/engine/order/try-chart.ts <file.bpmn> [<place>[:<word>=<value>] | <step>!<reason>] ...";
const HALF_A_SECOND = 500;

/** What one place was told to do: give words, or turn the step down. */
interface Told { readonly gives: Facts; readonly down: string | null }

/** Reads what was typed after the file. A place named twice gives both words. Pure. */
export function toldOf(words: readonly string[]): ReadonlyMap<string, Told> | string {
  const told = new Map<string, Told>();
  for (const word of words) {
    const m = /^([\w-]+)(?:!([\w-]+)|:(\w+)=(.*))?$/.exec(word);
    if (!m) return `cannot read "${word}"`;
    const [, place = "", down, field, value = ""] = m, before = told.get(place);
    told.set(place, { gives: { ...before?.gives, ...(field ? { [field]: value } : {}) }, down: down ?? before?.down ?? null });
  }
  return told;
}

/** The same chart, with every wait for a time cut to half a second. Pure. */
const hurried = (chart: Chart): Chart => ({
  ...chart,
  places: new Map([...chart.places].map(([id, p]) => [id, { ...p, ms: p.kind === "time" ? HALF_A_SECOND : p.ms, edges: p.edges.map((e) => (e.on === "time" ? { ...e, ms: HALF_A_SECOND } : e)) }])),
});

/** Takes one way through a chart. `end` is null when the run still waits for something nobody told it. */
export const tryChart = Effect.fn("order.tryChart")(function* (chart: Chart, told: ReadonlyMap<string, Told>) {
  const passed: string[] = [], seen = new Set<string>();
  const steps: Steps = Object.fromEntries([...chart.places.values()].filter((p) => p.kind === "service").map((p) => {
    const its = told.get(p.id);
    return [p.id, () => (its?.down ? Effect.fail(new TurnedDown({ why: its.down })) : Effect.succeed(its?.gives ?? {}))];
  }));
  const flow = Workflow.make("TryChart", { payload: { run: Schema.String }, idempotencyKey: (p) => p.run, success: Schema.Struct({ end: Schema.String, facts: Facts }), error: TurnedDown });
  const payload = { run: "one" };
  const walked = flow.toLayer(() => inOrder(hurried(chart), steps, {}, (id, visit) => { if (!seen.has(`${id}/${visit}`)) { seen.add(`${id}/${visit}`); passed.push(id); } }));
  return yield* Effect.gen(function* () {
    // Said before the run begins, so a message always comes before the time that is waited for beside it.
    for (const [id, { gives }] of told) if (chart.places.get(id)?.kind !== "service") {
      const deferred = heard(id), token = yield* DurableDeferred.tokenFromPayload(deferred, { workflow: flow, payload });
      yield* DurableDeferred.succeed(deferred, { token, value: gives });
    }
    const run = yield* Effect.forkChild(Effect.exit(flow.execute(payload)));
    // Every time is over in half a second, so a run that has come to no new place for three times that long waits for somebody.
    for (let before = -1; before !== passed.length;) {
      before = passed.length;
      const exit = yield* Fiber.join(run).pipe(Effect.timeoutOption(3 * HALF_A_SECOND));
      if (exit._tag === "Some") return { passed, end: Exit.isSuccess(exit.value) ? exit.value.value.end : null, exit: exit.value };
    }
    return { passed, end: null, exit: null };
  }).pipe(Effect.provide(walked.pipe(Layer.provideMerge(layerMemory))));
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const [file, ...words] = process.argv.slice(2);
    if (!file) return yield* new CannotRun({ message: USAGE });
    const told = toldOf(words);
    if (typeof told === "string") return yield* new CannotRun({ message: `${told}. ${USAGE}` });
    const xml = yield* (yield* VentureFs).readText(file).pipe(Effect.mapError((e) => new CannotRun({ message: describe(e), cause: e })));
    const chart = yield* readChart(xml).pipe(Effect.mapError((e) => new Refused({ rule: "a chart Naive runs", message: e.message })));
    const at = new Set([...chart.places.values()].flatMap((p) => [p.id, ...p.edges.map((e) => e.id)])), unknown = [...told.keys()].filter((id) => !at.has(id));
    if (unknown.length > 0) return yield* new CannotRun({ message: `the chart has no place called ${unknown.join(" or ")}` });
    const { passed, end, exit } = yield* tryChart(chart, told), titles = new Map([...chart.places.values()].map((p) => [p.id, p.name]));
    yield* Console.log(passed.map((id) => `${id}${titles.has(id) && titles.get(id) !== id ? `  ${titles.get(id)}` : ""}`).join("\n"));
    if (end !== null) { yield* Console.log(`\nIt ends at ${end}.`); return; }
    process.exitCode = 1;
    yield* Console.log(exit ? `\nIt stops at ${passed.at(-1)}, in a way the chart does not draw.` : `\nIt waits at ${passed.at(-1)}, and nothing said here answers it.`);
  }));
}
