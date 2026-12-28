// The order layer (order.design.ts): a BPMN chart runs in the order it draws, and a chart Naive cannot run is refused.
//   node packages/naive/src/engine/order/order-test.ts                                   every case
//   node --test-name-pattern="side by side" packages/naive/src/engine/order/order-test.ts  one case, by its name
// The runs are on Effect's own workflow engine, in memory. No step does anything outside. SEED=<n> draws other charts.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Cause, Effect, Exit, Layer, ManagedRuntime, Schema, Tracer } from "effect";
import { DurableDeferred, Workflow } from "effect/workflow";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { arrow, arrows, byChance, END, file, onBpmnEngine, service, START } from "./charts-for-tests.ts";
import { BadChart, type Chart, ChartGone, chartOf, durationMs, readChart, versionOf } from "./chart.ts";
import { Facts, heard, inOrder, type Lacks, lookAgain, type Steps, TurnedDown } from "./walk.ts";

const INVITE = readFileSync(new URL("./invite.bpmn", import.meta.url), "utf8");
/** The invitation with waits a test can sit through, and with one that never ends while a test runs. */
const QUICK = INVITE.replace("P5D", "PT0.4S").replace("P9D", "PT0.4S"), SLOW = INVITE.replace("P5D", "PT60S");
const TASKS = ["draft", "send", "remind", "read"] as const;

const nap = (ms: number): Promise<void> => new Promise((resolve) => { setTimeout(resolve, ms); });
/** Waits until something is so, and a little longer, in which what should not happen would. */
const until = async (is: () => boolean): Promise<void> => { for (let i = 0; i < 400 && !is(); i++) await nap(25); await nap(150); };
const read = (xml: string): Promise<Chart> => Effect.runPromise(readChart(xml));
const problems = async (xml: string, steps?: ReadonlySet<string>): Promise<readonly string[]> => {
  const exit = await Effect.runPromiseExit(readChart(xml, steps));
  if (Exit.isSuccess(exit)) return [];
  const error = Cause.squash(exit.cause);
  assert.ok(error instanceof BadChart, String(error));
  return error.problems;
};

let workflows = 0;
/** One run of a chart. `hears` gives a message or a person's answer, before the run waits for it or after. */
const begin = (chart: Chart, steps: Steps, lacks: Lacks = {}, on = layerMemory) => {
  const flow = Workflow.make(`Order${++workflows}`, { payload: { run: Schema.String }, idempotencyKey: (p) => p.run, success: Schema.Struct({ end: Schema.String, facts: Facts }), error: TurnedDown });
  const passed: string[] = [], counted = new Set<string>(), payload = { run: "one" };
  const listen = (id: string, visit: number): void => { const key = `${id}/${visit}`; if (!counted.has(key)) { counted.add(key); passed.push(id); } };
  const runtime = ManagedRuntime.make(flow.toLayer(() => inOrder(chart, steps, lacks, listen)).pipe(Layer.provideMerge(on)));
  const done = runtime.runPromiseExit(flow.execute(payload));
  return {
    done, passed,
    hears: (id: string, value: Facts = {}, visit = 1) => runtime.runPromise(Effect.gen(function* () {
      const deferred = heard(id, visit), token = yield* DurableDeferred.tokenFromPayload(deferred, { workflow: flow, payload });
      yield* DurableDeferred.succeed(deferred, { token, value });
    })),
    looks: (id: string, look: number) => runtime.runPromise(Effect.gen(function* () {
      const deferred = lookAgain(id, 1, look), token = yield* DurableDeferred.tokenFromPayload(deferred, { workflow: flow, payload });
      yield* DurableDeferred.succeed(deferred, { token, value: undefined });
    })),
    over: () => runtime.dispose(),
  };
};
/** The four steps of an invitation. Each is noted in `did`, and gives back what `given` says, or is turned down. */
const invitation = (given: Partial<Record<(typeof TASKS)[number], Facts | "turned-down">> = {}, did: string[] = []): Steps => Object.fromEntries(TASKS.map((id) => [id, () => Effect.suspend(() => {
  did.push(id);
  const back = given[id];
  return back === "turned-down" ? Effect.fail(new TurnedDown({ why: "no-such-address" })) : Effect.succeed(back ?? {});
})]));
const endOf = (exit: Exit.Exit<{ readonly end: string }, unknown>): string => (Exit.isSuccess(exit) ? exit.value.end : `failed: ${String(Cause.squash(exit.cause))}`);
/** Runs the quick invitation to its end, with everything that is said to it given before it is asked. */
const invited = async (given: Parameters<typeof invitation>[0], ...said: readonly (readonly [string, Facts?])[]): Promise<readonly [string, string]> => {
  const did: string[] = [], run = begin(await read(QUICK), invitation(given, did));
  for (const [id, facts] of said.toReversed()) await run.hears(id, facts);
  const end = endOf(await run.done);
  await run.over();
  return [end, did.join()];
};

test("an invitation runs in the order its chart draws", async () => {
  const did: string[] = [], run = begin(await read(SLOW), invitation({ read: { read_as: "yes" } }, did));
  await until(() => did.length > 0);
  assert.equal(did.join(), "draft", "nothing leaves before the founder's yes");
  await run.hears("yes");
  await until(() => did.length > 1);
  await run.hears("reply");
  await until(() => did.length > 2);
  assert.equal(did.join(), "draft,send,read", "after a reply it is read, and no reminder leaves");
  await run.hears("confirm", { answer: "yes" });
  assert.equal(endOf(await run.done), "answered");
  assert.equal(run.passed.join(" "), "start draft yes send first-wait reply read clear-no confirm answered");
  await run.over();
});

test("each way through leads to the end it draws", async () => {
  assert.deepEqual(await invited({}, ["call-off"]), ["called-off", "draft"]);
  assert.deepEqual(await invited({ send: "turned-down" }, ["yes"]), ["not-sent", "draft,send"]);
  assert.deepEqual(await invited({}, ["yes"]), ["no-answer", "draft,send,remind"]);
  assert.deepEqual(await invited({ read: { read_as: "no" } }, ["yes"], ["reply"]), ["said-no", "draft,send,read"]);
  assert.deepEqual(await invited({ read: { read_as: "later" } }, ["yes"], ["late-reply"], ["confirm"]), ["answered", "draft,send,remind,read"]);
});

test("charts put together by chance do the steps they were put together from, and bpmn-engine agrees", async () => {
  const seed = Number(process.env["SEED"] ?? 1), stepsIn = (passed: readonly string[]): string => passed.filter((id) => id.startsWith("t")).toSorted().join();
  const ran = await Promise.all(Array.from({ length: 60 }, async (_, i) => {
    const drawn = byChance(seed + i * 7919, 2 + (i % 3)), steps: Steps = Object.fromEntries(Object.entries(drawn.gives).map(([id, give]) => [id, (_facts: Facts, visit: number) => Effect.sync(() => give(visit))]));
    const run = begin(await read(drawn.xml), steps), end = endOf(await run.done);
    await run.over();
    assert.equal(end, "end", `seed ${seed + i * 7919}`);
    assert.equal(stepsIn(run.passed), stepsIn(drawn.does), `seed ${seed + i * 7919}`);
    const theirs = await Promise.race([onBpmnEngine(drawn.xml, drawn.gives).then(stepsIn, (e: Error) => e.message), nap(10_000).then(() => "it came to no end")]);
    return { steps: drawn.does.length, agrees: theirs === stepsIn(drawn.does) };
  }));
  assert.ok(ran.reduce((sum, r) => sum + r.steps, 0) > 200, "the charts are worth running");
  // On 360 other charts, tried on 2026-12-26, bpmn-engine 26.0.6 did not do what two were put together from.
  assert.ok(ran.filter((r) => !r.agrees).length <= 3, `bpmn-engine differs on ${ran.filter((r) => !r.agrees).length} of 60`);
});

test("the invitation takes the same way on bpmn-engine", async () => {
  const run = begin(await read(QUICK), invitation({ read: { read_as: "yes" } })), nothing = (): Facts => ({});
  for (const id of ["yes", "reply", "confirm"]) await run.hears(id);
  await run.done;
  await run.over();
  const theirs = await onBpmnEngine(QUICK, { draft: nothing, send: nothing, remind: nothing, read: () => ({ read_as: "yes" }) }, { yes: {}, reply: {}, confirm: {} });
  const seen = (passed: readonly string[]): string => passed.filter((id) => ["draft", "yes", "send", "reply", "read", "confirm", "answered"].includes(id)).join();
  assert.equal(seen(run.passed), "draft,yes,send,reply,read,confirm,answered");
  assert.equal(seen(theirs), seen(run.passed));
});

test("a part Naive does not run is refused by its id", async () => {
  const parts = {
    script: '<scriptTask id="s"/>', inclusive: '<inclusiveGateway id="s"/>', process: '<subProcess id="s"/>', many: '<serviceTask id="s"><multiInstanceLoopCharacteristics/></serviceTask>',
    signal: '<intermediateCatchEvent id="s"><signalEventDefinition/></intermediateCatchEvent>', months: '<intermediateCatchEvent id="s"><timerEventDefinition><timeDuration>P1M</timeDuration></timerEventDefinition></intermediateCatchEvent>',
  };
  for (const [what, part] of Object.entries(parts)) {
    const said = await problems(file(`${START}${part}${arrows("start > s, s > end")}${END}`));
    assert.ok(said.some((p) => p.startsWith("s: Naive does not run")), `${what}: ${said.join("; ")}`);
  }
  const beside = await problems(file(`${START}<userTask id="s"/><boundaryEvent id="b" attachedToRef="s" cancelActivity="false"><messageEventDefinition/></boundaryEvent>${arrows("start > s, s > end, b > end")}${END}`));
  assert.match(beside.join(), /^b: on the edge of a task/);
  assert.match((await problems("<hello/>")).join(), /it is not BPMN/);
  assert.match((await problems("no file at all")).join(), /it is not BPMN/);
});

test("a part that points at something Naive does not run is refused by its id", async () => {
  // The BPMN reader hides what points at another part of the file, so a loop over a part's own fields never meets it.
  const named = '<message id="m"/><error id="x"/><interface id="i" name="i"><operation id="op" name="op"><inMessageRef>m</inMessageRef></operation></interface>';
  const at = (part: string, more = ""): Promise<readonly string[]> => problems(file(`${START}${part}${more}${arrows("start > s, s > end")}${END}`).replace("<process", `${named}<process`));
  assert.deepEqual(await at(service("s")), [], "the same chart without it is read");
  assert.deepEqual(await at('<serviceTask id="s" operationRef="op"/>'), ['s: Naive does not run "operationRef"']);
  assert.deepEqual(await at('<intermediateCatchEvent id="s"><messageEventDefinition messageRef="m" operationRef="op"/></intermediateCatchEvent>'), ['s: Naive does not run "messageRef"', 's: Naive does not run "operationRef"']);
  assert.deepEqual(await at(service("s"), `<boundaryEvent id="b" attachedToRef="s"><errorEventDefinition errorRef="x"/></boundaryEvent>${arrow("b", "end")}`), ['b: Naive does not run "errorRef"']);
});

test("a chart that is wrong in itself is refused, with everything that is wrong at once", async () => {
  const wrong: Readonly<Record<string, readonly [string, RegExp]>> = {
    "a circle with no way out": [`${service("a")}${service("b")}${arrows("start > a, a > b, b > a")}`, /a: from here it never ends/],
    "a step nothing leads to": [`${service("a")}${arrows("start > end, a > end")}`, /a: nothing leads to it/],
    "a choice with no default": [`<exclusiveGateway id="x"/>${service("a")}${arrow("start", "x")}${arrow("x", "a", 'k = "1"')}${arrow("x", "end", 'k = "2"')}${arrow("a", "end")}`, /x: every way out needs a condition/],
    "a condition it cannot read": [`<exclusiveGateway id="x" default="x-end"/>${service("a")}${arrow("start", "x")}${arrow("x", "a", "k &gt; 3")}${arrow("x", "end")}${arrow("a", "end")}`, /x-a: a condition is written/],
    "ways that never meet": [`<parallelGateway id="x"/>${service("a")}${service("b")}<parallelGateway id="j"/><endEvent id="end2"/>${arrows("start > x, x > a, x > b, a > j, b > end2, j > end")}`, /x: its ways do not all come together/],
    "a way back out of ways side by side": [`<exclusiveGateway id="m"/><parallelGateway id="x"/>${service("a")}${service("b")}<exclusiveGateway id="again" default="again-j"/><parallelGateway id="j"/>${arrows("start > m, m > x, x > a, x > b, b > j, j > end, a > again, again > j")}${arrow("again", "m", 'k = "1"')}`, /x: its ways do not all come together/],
    "two steps after one": [`${service("a")}${service("b")}${arrows("start > a, a > b, a > end, b > end")}`, /a: 2 arrows leave it/],
    "two starts": [`<startEvent id="second"/>${arrows("start > end, second > end")}`, /p: a chart has one start, and this one has 2/],
  };
  for (const [what, [parts, says]] of Object.entries(wrong)) assert.match((await problems(file(`${START}${parts}${END}`))).join("\n"), says, what);
  const several = await problems(file(`${START}${service("a")}<scriptTask id="s"/><exclusiveGateway id="x"/>${arrows("start > a, a > x, s > end")}${arrow("x", "s", 'k = "1"')}${arrow("x", "end", 'k = "2"')}${END}`), new Set(["b"]));
  assert.deepEqual(several.map((p) => p.split(":")[0]).toSorted(), ["a", "s", "x"], "each part that is wrong is named in one go");
  assert.deepEqual(await problems(INVITE, new Set(TASKS)), [], "and the invitation is refused for nothing");
});

test("two tasks that do not need each other run side by side, and what follows waits for both", async () => {
  const chart = await read(file(`${START}<parallelGateway id="x"/>${["a", "b", "c"].map(service).join("")}<parallelGateway id="j"/>${arrows("start > x, x > a, x > b, a > j, b > j, j > c, c > end")}${END}`));
  const log: string[] = [], work = (id: string, ms: number) => () => Effect.promise(async () => { log.push(`${id} begins`); await nap(ms); log.push(`${id} ends`); return { [id]: "done" }; });
  const run = begin(chart, { a: work("a", 200), b: work("b", 80), c: work("c", 1) }), exit = await run.done;
  await run.over();
  assert.equal(log.join(), "a begins,b begins,b ends,a ends,c begins,c ends");
  assert.ok(Exit.isSuccess(exit) && exit.value.facts["a"] === "done" && exit.value.facts["b"] === "done", "and it knows what both gave");
});

test("a task waits until its inputs are there", async () => {
  let looks = 0;
  const did: string[] = [], there = new Set<string>();
  const run = begin(await read(SLOW), invitation({ read: { read_as: "no" } }, did), { send: () => Effect.sync(() => { looks++; return ["mailbox", "address"].filter((x) => !there.has(x)); }) });
  await run.hears("yes");
  await until(() => looks > 0);
  assert.equal(did.join(), "draft", "two inputs are missing");
  there.add("mailbox");
  await run.looks("send", 1);
  await until(() => looks > 1);
  assert.equal(did.join(), "draft", "one is still missing");
  there.add("address");
  await run.looks("send", 2);
  await until(() => did.length > 1);
  assert.equal(did.join(), "draft,send");
  await run.hears("reply");
  assert.equal(endOf(await run.done), "said-no");
  await run.over();
});

test("a task in a circle is done anew each time round", async () => {
  const chart = await read(file(`${START}<exclusiveGateway id="m"/>${service("ask")}<exclusiveGateway id="x" default="x-m"/>${arrows("start > m, m > ask, ask > x, x > m")}${arrow("x", "end", 'enough = "yes"')}${END}`));
  const saw: number[] = [], run = begin(chart, { ask: (_facts, visit) => Effect.sync(() => { saw.push(visit); return { enough: visit === 200 ? "yes" : "no" }; }) });
  assert.equal(endOf(await run.done), "end");
  await run.over();
  assert.deepEqual(saw, Array.from({ length: 200 }, (_, i) => i + 1));
});

test("a reply and the end of the wait in the same moment take one way", async () => {
  const chart = await read(QUICK);
  await Promise.all(Array.from({ length: 10 }, async (_, i) => {
    const did: string[] = [], run = begin(chart, invitation({ read: { read_as: "no" } }, did));
    await run.hears("yes");
    await nap(395 + i * 2);
    await run.hears("reply");
    await run.hears("late-reply");
    assert.equal(endOf(await run.done), "said-no");
    assert.equal(did.filter((d) => d === "read").length, 1, did.join());
    await run.over();
  }));
});

test("a message that comes before the run waits for it is kept", async () => {
  assert.deepEqual(await invited({ read: { read_as: "no" } }, ["yes"], ["reply"]), ["said-no", "draft,send,read"]);
});

test("a step that ends in a way the chart does not draw ends the run, with the reason", async () => {
  const run = begin(await read(INVITE), invitation({ draft: "turned-down" })), exit = await run.done;
  await run.over();
  assert.ok(Exit.isFailure(exit));
  const error = Cause.squash(exit.cause);
  assert.ok(error instanceof TurnedDown && error.why === "no-such-address", String(error));
});

test("a run keeps the version of the chart it began with", async () => {
  const more = QUICK.replace('<sequenceFlow id="f4" sourceRef="yes" targetRef="send" />', '<sequenceFlow id="f4" sourceRef="yes" targetRef="again" /><serviceTask id="again" /><sequenceFlow id="f4b" sourceRef="again" targetRef="send" />');
  const [was, now] = [await read(QUICK), await read(more)], [old, latest] = [versionOf(was), versionOf(now)];
  assert.notEqual(old, latest);
  const goesOn = async (version: string): Promise<string> => {
    const did: string[] = [], run = begin(await Effect.runPromise(chartOf([was, now], version)), { ...invitation({ read: { read_as: "no" } }, did), again: () => Effect.sync(() => { did.push("again"); return {}; }) });
    await run.hears("reply");
    await run.hears("yes");
    await run.done;
    await run.over();
    return did.join();
  };
  assert.equal(await goesOn(old), "draft,send,read");
  assert.equal(await goesOn(latest), "draft,again,send,read");
  const gone = await Effect.runPromiseExit(chartOf([now], old));
  assert.ok(Exit.isFailure(gone) && Cause.squash(gone.cause) instanceof ChartGone, "a release without the old chart says so");
  const moved = await read(QUICK.replace('x="57" y="52"', 'x="90" y="70"').replace('name="Write the draft"', 'name="Draft the mail"'));
  assert.equal(versionOf(moved), old, "a box moved or renamed is no new version");
});

test("each step is one span, named by its id in the chart, and holds nothing the run knows", async () => {
  const spans: Tracer.NativeSpan[] = [], tracer = Tracer.make({ span: (options) => { const span = new Tracer.NativeSpan(options); spans.push(span); return span; } });
  const chart = await read(QUICK), run = begin(chart, invitation({ send: "turned-down", draft: { subject: "never in a trace" } }), {}, layerMemory.pipe(Layer.provideMerge(Layer.succeed(Tracer.Tracer, tracer))));
  await run.hears("yes");
  await run.done;
  await run.over();
  const steps = spans.filter((s) => /^order\.(draft|send)$/.test(s.name));
  assert.deepEqual(steps.map((s) => [s.name, s.status._tag === "Ended" && Exit.isSuccess(s.status.exit)]), [["order.draft", true], ["order.send", false]]);
  for (const s of steps) assert.deepEqual(Object.fromEntries(s.attributes), { "order.chart": "invite", "order.version": versionOf(chart), "order.visit": 1 });
  assert.ok(!spans.some((s) => JSON.stringify([...s.attributes]).includes("never in a trace")));
});

test("a duration is read in weeks to seconds, and a month is not one", () => {
  assert.deepEqual(["P5D", "P2W", "PT1H30M", "PT0.5S", "P1M", "P", "PT", "five days"].map(durationMs), [432_000_000, 1_209_600_000, 5_400_000, 500, null, null, null, null]);
});
