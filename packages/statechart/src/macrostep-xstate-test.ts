/**
 * The kernel's macrostep against XState 5, an independent interpreter of the same statechart semantics. Seeded random
 * charts run the same events through both, and the active states must agree after every step. macrostep-test.ts compares
 * ours with the standard's own Appendix D; this one catches a reading of the standard both of ours could share.
 *
 * XState departs from Appendix D in one place, and chart 78 with history reaches it: when a leaf's transition is dropped in a
 * conflict, its sibling leaf without one of its own may still take the parallel parent's, which XState never offers.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { type AnyMachineSnapshot, type AnyStateMachine, createMachine, initialTransition, transition } from "xstate";
import { NodeFs, Files } from "../../effect-core/src/fs.ts";
import { type Chart, initialConfig, legal, macrostep, type StateNode } from "./macrostep.ts";

type RandomChart = Chart<string, string>;
type Row = RandomChart["transitions"][number];
const EVENTS = ["e1", "e2", "e3"] as const, CHARTS = 600, STEPS = 12;

const random = (seed: number) => {
  let r = seed;
  const next = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 2 ** 32; };
  return { next, pick: <X>(xs: readonly X[]): X => xs[Math.floor(next() * xs.length)]! };
};

/** A random chart. Transitions are listed in state order, because XState groups them by state; a done event's target is atomic. */
const chartOf = (seed: number, done: boolean, history: boolean): { readonly chart: RandomChart; readonly pick: <X>(xs: readonly X[]) => X } => {
  const { next, pick } = random(seed);
  const states: Record<string, StateNode<string>> = { root: { type: "compound", parent: null, initial: "s0" } };
  let n = 0;
  const grow = (parent: string, level: number): void => {
    const inParallel = states[parent]!.type === "parallel", count = 2 + Math.floor(next() * 2);
    let first: string | undefined;
    for (let i = 0; i < count; i++) {
      const id = `s${n++}`, x = next();
      first ??= id;
      const type = inParallel ? (level < 3 ? "compound" : "atomic") : level < 3 && x < 0.3 ? "compound" : level < 3 && x < 0.45 ? "parallel" : i > 0 && x > 0.8 ? "final" : "atomic";
      states[id] = type === "compound" ? { type, parent, initial: "", ...(history && next() < 0.5 ? { history: pick(["shallow", "deep"] as const) } : {}) } : { type, parent };
      if (type === "compound" || type === "parallel") grow(id, level + 1);
    }
    const p = states[parent]!;
    if (p.type === "compound") states[parent] = { ...p, initial: first! };
  };
  grow("root", 0);
  const order = Object.keys(states), all = order.filter((s) => s !== "root"), sources = all.filter((s) => states[s]!.type !== "final");
  const rows: Row[] = Array.from({ length: all.length + 5 }, () => {
    const to = pick(all), node = states[to]!, resume = node.type === "compound" && node.history !== undefined && next() < 0.6;
    return { from: pick(sources), on: pick(EVENTS), to, ...(resume ? { history: true as const } : {}) };
  });
  if (done) for (const s of sources) if (states[s]!.type !== "atomic" && next() < 0.4) rows.push({ from: s, on: `done.${s}`, to: pick(all.filter((a) => states[a]!.type === "atomic")) });
  rows.sort((a, b) => order.indexOf(a.from) - order.indexOf(b.from));
  return { chart: { root: "root", states, transitions: rows }, pick };
};

/** The same chart as XState writes it. `reenter` is SCXML's external transition, which is ours. */
const inXState = (chart: RandomChart): AnyStateMachine => {
  const node = (id: string): Record<string, unknown> => {
    const n = chart.states[id]!, kids = Object.keys(chart.states).filter((k) => chart.states[k]!.parent === id);
    const on: Record<string, object[]> = {}, onDone: object[] = [];
    for (const t of chart.transitions) if (t.from === id) (t.on.startsWith("done.") ? onDone : (on[t.on] ??= [])).push({ target: `#${t.to}${t.history ? "_h" : ""}`, reenter: true });
    const states = {
      ...Object.fromEntries(kids.map((k) => [k, node(k)])),
      ...(n.type === "compound" && n.history ? { [`${id}_h`]: { id: `${id}_h`, type: "history", history: n.history } } : {}),
    };
    return {
      id, on, ...(n.type === "final" || n.type === "parallel" ? { type: n.type } : {}), ...(n.type === "compound" ? { initial: n.initial } : {}),
      ...(kids.length ? { states } : {}), ...(onDone.length ? { onDone } : {}),
    };
  };
  return createMachine(node("root") as Parameters<typeof createMachine>[0]);
};

const oursActive = (active: ReadonlySet<string>) => [...active].sort().join();
const theirsActive = (s: AnyMachineSnapshot) => s._nodes.map((n) => n.id).sort().join();

/** The charts on which the two disagree, and how many steps they took together. */
const compare = (done: boolean, history: boolean) => {
  const differ: number[] = [];
  let steps = 0;
  for (let i = 1; i <= CHARTS; i++) {
    const { chart, pick } = chartOf(i * 7919, done, history), machine = inXState(chart);
    let [theirs] = initialTransition(machine) as [AnyMachineSnapshot, unknown], ours = initialConfig(chart);
    let same = oursActive(ours.active) === theirsActive(theirs);
    for (let j = 0; same && j < STEPS && theirs.status === "active"; j++) {
      const event = pick(EVENTS), step = macrostep(chart, ours, event);
      // A chart whose done events never end has no answer on either side.
      if (step._tag === "NoEnd") break;
      [theirs] = transition(machine, theirs, { type: event }) as [AnyMachineSnapshot, unknown];
      if (step._tag === "Moved") ours = step.cfg;
      steps++;
      assert.ok(legal(chart, ours.active), `chart ${i} rests in a legal configuration`);
      same = oursActive(ours.active) === theirsActive(theirs);
    }
    if (!same) differ.push(i);
  }
  return { differ, steps };
};

for (const done of [false, true]) {
  test(`charts ${done ? "with" : "without"} done events and no history agree with XState`, () => {
    const { differ, steps } = compare(done, false);
    assert.deepEqual(differ, []);
    assert.ok(steps > 1000, `${steps} steps were compared`);
  });
  test(`charts ${done ? "with" : "without"} done events, with history, agree but where XState departs from Appendix D`, () => {
    const { differ, steps } = compare(done, true);
    assert.deepEqual(differ, [78]);
    assert.ok(steps > 1000, `${steps} steps were compared`);
  });
}

test("the XState compared with is the one whose source is in tools/repos/xstate", async () => {
  const version = (from: string) => Effect.runPromise(Effect.gen(function* () {
    const text = yield* (yield* Files).readText(fileURLToPath(new URL(from, import.meta.url)));
    return (JSON.parse(text) as { readonly version: string }).version;
  }).pipe(Effect.provide(NodeFs)));
  assert.equal(await version(import.meta.resolve("xstate/package.json")), await version("../../../../tools/repos/xstate/packages/core/package.json"));
});
