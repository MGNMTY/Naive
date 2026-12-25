// The charts that tie the Lean model of the kernel's statechart machine (packages/naive/lean/Naive/Graph/Statechart.lean)
// to the TypeScript (macrostep.ts), EE-499. It walks each chart's configurations from its start, sends every event to
// each one, and writes the answer of the real `macrostep` as a Lean `example`, so `lake build` checks that the Lean
// model gives the same configuration, history and trace.
//
//   node packages/daedalus/scripts/graph-lean.ts            writes the file below with the graph's other two
//   node packages/daedalus/scripts/graph-lean.ts --check    exit 1 when the committed file differs from a fresh run
//
// It is pure: graph-lean.ts reads and writes the file. A change to macrostep.ts changes the text, so --check fails
// until the file is regenerated, and the regenerated file fails `lake build` unless the Lean model agrees.
//
// The written charts each hold one rule of the algorithm. The random ones are small charts from fixed seeds, for the
// rules nobody thought to write down. A chart's guards are not in the model, so a kind's row is taken here as if its guard holds.

import { conformanceNested } from "./conformance-nested.ts";
import { type Chart, chartOf, type Config, initialConfig, legal, type Macro, macrostep, type StateNode, type Trace, type Transition } from "./macrostep.ts";

export const STATECHART_CASES = "packages/naive/lean/Naive/Generated/StatechartCases.lean";

type AnyChart = Chart<string, string>;
type Row = Transition<string, string>;

/** How many configurations of one chart are walked. A chart with fewer is walked whole. */
const WALKED = 10;
/** The conformance kind is walked until each of its rows has been taken, which conformance-features-test.ts holds. */
const WALKED_CONFORMANCE = 18;
const SEEDS = [2, 3, 5, 6, 7, 8, 9, 12] as const;

const root = (initial: string): StateNode<string> => ({ type: "compound", parent: null, initial });
const compound = (parent: string, initial: string, history?: "shallow" | "deep"): StateNode<string> => ({ type: "compound", parent, initial, ...(history ? { history } : {}) });
const parallel = (parent: string): StateNode<string> => ({ type: "parallel", parent });
const atomic = (parent: string): StateNode<string> => ({ type: "atomic", parent });
const final = (parent: string): StateNode<string> => ({ type: "final", parent });

/** The machine view's example, which machine-statechart-test.ts runs as a kind: a piece of work with a review region
 *  beside an approval region, that can be paused and resumed. */
const work = chartOf<string, string>({
  states: {
    open: { type: "parallel" },
    work: { type: "compound", parent: "open", initial: "drafting", history: "deep" },
    drafting: { parent: "work" }, review: { parent: "work" }, accepted: { type: "final", parent: "work" },
    approval: { type: "compound", parent: "open", initial: "waiting", history: "deep" },
    waiting: { parent: "approval" }, signed: { type: "final", parent: "approval" },
    paused: {}, done: {}, gone: { absorbing: true },
  },
  initial: "open",
  moves: [
    { from: "drafting", on: "submit", to: "review" },
    { from: "review", on: "accept", to: "accepted" },
    { from: "waiting", on: "sign", to: "signed" },
    { from: "open", on: "pause", to: "paused" },
    { from: "paused", on: "resume", to: "open", history: true },
    { from: "paused", on: "restart", to: "open" },
    { from: "open", on: "note", to: "same" },
    { from: ["open", "paused"], on: "cancel", to: "gone" },
    { from: "open", on: "done.open", to: "done" },
  ],
});

/** The conformance kind with nested states, which holds every feature the machine view lists. Its one guard is not in the
 *  model, so its row is taken here. */
const conformance: AnyChart = chartOf<string, string>({ states: conformanceNested.states, initial: conformanceNested.initial.s, moves: [...conformanceNested.moves, ...conformanceNested.done ?? []] });

/** Two regions whose transitions leave the same states. The first region's stands, however deep the other's source
 *  is, and on `inner` a source inside the other's source replaces it, whichever was picked first. */
const conflict: AnyChart = {
  root: "root",
  states: {
    root: root("live"), live: parallel("root"),
    left: compound("live", "l1"), l1: atomic("left"),
    right: compound("live", "deeper"), deeper: compound("right", "d1"), d1: atomic("deeper"), d2: atomic("deeper"),
    outA: atomic("root"), outB: atomic("root"),
  },
  transitions: [
    { from: "d1", on: "go", to: "outB" }, { from: "l1", on: "go", to: "outA" },
    { from: "live", on: "inner", to: "outA" }, { from: "d1", on: "inner", to: "d2" },
    { from: "d1", on: "both", to: "d2" }, { from: "l1", on: "both", to: "l1", stay: true },
    { from: "outA", on: "back", to: "d2" }, { from: "outB", on: "back", to: "live" },
  ],
};

/** A compound that moves inside itself, with and without `internal`, to itself, and to its own history, which is
 *  written as it leaves and read as it comes back. */
const inside: AnyChart = {
  root: "root",
  states: {
    root: root("box"), box: compound("root", "one", "shallow"), one: atomic("box"), two: atomic("box"), away: atomic("root"),
  },
  transitions: [
    { from: "box", on: "keep", to: "two", internal: true }, { from: "box", on: "leave", to: "two" },
    { from: "box", on: "again", to: "box" }, { from: "box", on: "renew", to: "box", history: true }, { from: "box", on: "out", to: "away" },
    { from: "away", on: "resume", to: "box", history: true }, { from: "away", on: "enter", to: "box" },
    { from: "one", on: "own", to: "box", history: true }, { from: "two", on: "own", to: "box", history: true },
    { from: "away", on: "keep", to: "one", internal: true },
  ],
};

/** Shallow and deep history over the same shape, and a leaf that goes to the history of a state two levels above it,
 *  whose remembered leaf shares a nearer parent with it. */
const memory: AnyChart = {
  root: "root",
  states: {
    root: root("deep"),
    deep: compound("root", "a", "deep"), a: atomic("deep"), b: compound("deep", "b1"), b1: atomic("b"), b2: atomic("b"),
    flat: compound("root", "p", "shallow"), p: atomic("flat"), q: compound("flat", "q1"), q1: atomic("q"), q2: atomic("q"),
    off: atomic("root"),
  },
  transitions: [
    { from: "a", on: "next", to: "b2" }, { from: "b2", on: "next", to: "b1" }, { from: "p", on: "next", to: "q2" }, { from: "q2", on: "next", to: "p" },
    { from: "deep", on: "swap", to: "flat", history: true }, { from: "flat", on: "swap", to: "deep", history: true },
    { from: "deep", on: "off", to: "off" }, { from: "flat", on: "off", to: "off" },
    { from: "off", on: "deep", to: "deep", history: true }, { from: "off", on: "flat", to: "flat", history: true }, { from: "off", on: "fresh", to: "deep" },
    { from: "b1", on: "recall", to: "deep", history: true }, { from: "b2", on: "recall", to: "deep", history: true },
  ],
};

/** Regions inside a region. Both inner regions finish on one event, so the parallel above them finishes in the same
 *  microstep, and the one above that when the last region is final too. */
const nested: AnyChart = {
  root: "root",
  states: {
    root: root("all"), all: parallel("root"),
    pair: parallel("all"), x: compound("pair", "x1"), x1: atomic("x"), x2: final("x"), y: compound("pair", "y1"), y1: atomic("y"), y2: final("y"),
    z: compound("all", "z1"), z1: atomic("z"), z2: final("z"),
    end: atomic("root"),
  },
  transitions: [
    { from: "x1", on: "finish", to: "x2" }, { from: "y1", on: "finish", to: "y2" }, { from: "x1", on: "left", to: "x2" },
    { from: "z1", on: "last", to: "z2" }, { from: "z1", on: "deep", to: "x2" },
    { from: "all", on: "done.all", to: "end" }, { from: "end", on: "back", to: "y2" },
  ],
};

/** Two regions that finish on one event, where the second region's done event leaves before the parallel's is run. */
const together: AnyChart = {
  root: "root",
  states: {
    root: root("both"), both: parallel("root"),
    left: compound("both", "l1"), l1: atomic("left"), l2: final("left"), right: compound("both", "r1"), r1: atomic("right"), r2: final("right"),
    end: atomic("root"), other: atomic("root"),
  },
  transitions: [
    { from: "l1", on: "finish", to: "l2" }, { from: "r1", on: "finish", to: "r2" }, { from: "l1", on: "left", to: "l2" },
    { from: "both", on: "done.both", to: "end" }, { from: "right", on: "done.right", to: "other" }, { from: "other", on: "back", to: "both" },
  ],
};

/** Done events that raise each other for ever, which the bound stops, and one that settles after two. */
const loop: AnyChart = {
  root: "root",
  states: {
    root: root("start"), start: atomic("root"),
    a: compound("root", "af"), af: final("a"), b: compound("root", "bf"), bf: final("b"),
    m: compound("root", "mf"), mf: final("m"), n: compound("root", "nf"), nf: final("n"), rest: atomic("root"),
  },
  transitions: [
    { from: "start", on: "go", to: "a" }, { from: "a", on: "done.a", to: "b" }, { from: "b", on: "done.b", to: "a" },
    { from: "start", on: "twice", to: "m" }, { from: "m", on: "done.m", to: "n" }, { from: "n", on: "done.n", to: "rest" },
  ],
};

/** Done events run in the order they were raised: one raised by a done event waits behind the ones before it. */
const order: AnyChart = {
  root: "root",
  states: {
    root: root("both"), both: parallel("root"),
    x: compound("both", "x1"), x1: atomic("x"), x2: final("x"), y: compound("both", "y1"), y1: atomic("y"), y2: final("y"),
    q: compound("root", "qf"), qf: final("q"), before: atomic("root"), after: atomic("root"),
  },
  transitions: [
    { from: "x1", on: "finish", to: "x2" }, { from: "y1", on: "finish", to: "y2" },
    { from: "both", on: "done.x", to: "q" }, { from: "q", on: "done.y", to: "before" }, { from: "q", on: "done.q", to: "after" },
  ],
};

/** A chart with the rows a kind may have (EE-549). Not filled in yet. */
export const accepted = (c: AnyChart): AnyChart => c;

/** A small random chart: up to three levels, every type of state, both histories, and transitions of every form. */
const randomChart = (seed: number): AnyChart => {
  let r = seed * 7919;
  const next = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 2 ** 32; };
  const pick = <X>(xs: readonly X[]): X => xs[Math.floor(next() * xs.length)]!;
  const states: Record<string, StateNode<string>> = {};
  const grow = (id: string, parent: string | null, type: StateNode<string>["type"], level: number): void => {
    const names = Array.from({ length: 2 + Math.floor(next() * 1.4) }, (_, i) => `${id}${i}`);
    const kept = next() < 0.6 && parent !== null ? { history: pick(["shallow", "deep"] as const) } : {};
    states[id] = type === "compound" ? { type, parent, initial: names[0]!, ...kept } : { type, parent };
    if (type !== "compound" && type !== "parallel") return;
    names.forEach((name, i) => {
      const x = next();
      const kind = level > 1 ? (type === "compound" && i > 0 && x > 0.5 ? "final" : "atomic")
        : type === "parallel" ? "compound" : x < 0.35 ? "compound" : x < 0.6 ? "parallel" : i > 0 && x > 0.8 ? "final" : "atomic";
      grow(name, id, kind, level + 1);
    });
  };
  grow("s", null, "compound", 0);
  const all = Object.keys(states).filter((s) => s !== "s"), sources = all.filter((s) => states[s]!.type !== "final");
  const toHistory = (to: string) => { const n = states[to]!; return (n.type === "parallel" || (n.type === "compound" && n.history !== undefined)) && next() < 0.6 ? { history: true as const } : {}; };
  const rows = Array.from({ length: all.length + 4 }, (): Row => {
    const from = pick(sources), on = pick(["e1", "e2", "e3"]);
    if (next() < 0.1) return { from, on, to: from, stay: true };
    const to = pick(all);
    return { from, on, to, ...toHistory(to), ...(next() < 0.3 ? { internal: true as const } : {}) };
  });
  const dones = sources.filter((s) => states[s]!.type !== "atomic" && next() < 0.5).map((s): Row => { const to = pick(all); return { from: s, on: `done.${s}`, to, ...toHistory(to) }; });
  return { root: "s", states, transitions: [...rows, ...dones] };
};

/** Every chart the Lean model is checked on, by the name its Lean definition has. */
export const STATECHARTS: readonly (readonly [string, AnyChart])[] = [
  ["work", work], ["conformance", conformance], ["conflict", conflict], ["inside", inside], ["memory", memory], ["nested", nested], ["together", together], ["loop", loop], ["order", order],
  ...SEEDS.map((seed) => [`random${seed}`, randomChart(seed)] as const),
];

const lit = (s: string): string => JSON.stringify(s);
const list = (xs: Iterable<string>): string => `[${[...xs].map(lit).join(", ")}]`;
const configLean = (c: Config<string>): string => `⟨${list(c.active)}, [${[...c.history].map(([s, kept]) => `(${lit(s)}, ${list(kept)})`).join(", ")}]⟩`;
const traceLean = (t: Trace<string>): string => `⟨${list(t.exited)}, ${list(t.entered)}, ${list(t.done)}⟩`;
const kindLean = (n: StateNode<string>): string =>
  n.type === "compound" ? `.compound ${lit(n.initial)} ${n.history ? `(some .${n.history})` : "none"}` : `.${n.type}`;
const rowLean = (t: Row): string =>
  `{ src := ${lit(t.from)}, on := ${lit(t.on)}, to := ${lit(t.to)}${t.history ? ", history := true" : ""}${t.internal ? ", internal := true" : ""}${t.stay ? ", stay := true" : ""} }`;

const chartLean = (name: string, c: AnyChart): string => [
  `def ${name} : Chart where`,
  `  root := ${lit(c.root)}`,
  `  states := [\n${Object.entries(c.states).map(([s, n]) => `    ⟨${lit(s)}, ${n.parent === null ? "none" : `some ${lit(n.parent)}`}, ${kindLean(n)}⟩`).join(",\n")}\n  ]`,
  `  trans := [\n${c.transitions.map((t) => `    ${rowLean(t)}`).join(",\n")}\n  ]`,
].join("\n");

const prove = (claim: string): string => `example : ${claim} := by decide +kernel`;
const legalLean = (name: string, c: AnyChart, active: readonly string[]): string => prove(`decide (Legal ${name} ${list(active)}) = ${legal(c, new Set(active))}`);

/** Every event sent to every configuration walked, breadth first from the start, with the rows each one took. */
export function walk(name: string, c: AnyChart): readonly { readonly at: Config<string>; readonly event: string; readonly did: Macro<string>; readonly taken: readonly Row[] }[] {
  const start = initialConfig(c), most = name === "conformance" ? WALKED_CONFORMANCE : WALKED;
  const events = [...new Set(c.transitions.map((t) => t.on).filter((on) => !on.startsWith("done.")))].sort();
  const key = (k: Config<string>) => JSON.stringify([[...k.active].sort(), [...k.history].map(([s, kept]) => [s, [...kept].sort()]).sort()]);
  const seen = new Set([key(start)]), queue = [start], out = [];
  for (let at = queue.shift(); at !== undefined; at = queue.shift()) {
    for (const event of events) {
      const taken: Row[] = [], did = macrostep(c, at, event, undefined, (_on, micro) => taken.push(...micro.taken));
      out.push({ at, event, did, taken });
      if (did._tag !== "Moved" || seen.size >= most || seen.has(key(did.cfg))) continue;
      seen.add(key(did.cfg));
      queue.push(did.cfg);
    }
  }
  return out;
}

/** One chart's cases: its start, what is legal near its start, and every event in every configuration walked. */
function casesOf(name: string, c: AnyChart): readonly string[] {
  const start = initialConfig(c);
  const at = [...start.active], others = Object.keys(c.states).filter((s) => !start.active.has(s));
  const out = [
    prove(`${name}.WellFormed`),
    prove(`initialConfig ${name} = ${configLean(start)}`),
    legalLean(name, c, at),
    ...at.map((s) => legalLean(name, c, at.filter((x) => x !== s))),
    ...others.map((s) => legalLean(name, c, [...at, s])),
  ];
  for (const { at: from, event, did } of walk(name, c)) {
    const answer = did._tag === "Moved" ? `.moved ${configLean(did.cfg)} [${did.trace.map(traceLean).join(", ")}]`
      : did._tag === "NoEnd" ? `.noEnd ${did.after}` : ".noTransition";
    out.push(prove(`runToEnd ${name} ${configLean(from)} ${lit(event)} = ${answer}`));
  }
  return out;
}

/** The Lean file holding every chart and its cases. */
export function renderStatechartCases(): string {
  const out = [
    "/-",
    "  Generated by `node packages/daedalus/scripts/graph-lean.ts` from `packages/kernel/src/machine/macrostep.ts` and the",
    "  charts in `packages/kernel/src/machine/statechart-cases.ts`. Never edited by hand: `--check` fails when this file",
    "  differs from a fresh run. Each example is a result of the TypeScript `initialConfig`, `legal` or `macrostep`, and",
    "  `decide` checks in the kernel that the Lean model in `Naive/Graph/Statechart.lean` gives the same one.",
    "-/",
    "import Naive.Graph.Statechart",
    "",
    "namespace Graph.StatechartCases",
    "",
    "open Graph.Statechart",
    "",
  ];
  for (const [name, c] of STATECHARTS) {
    const cases = casesOf(name, c);
    out.push(`/-! ## ${name}: ${cases.length} cases over ${Object.keys(c.states).length} states -/`, "", chartLean(name, c), "", ...cases, "");
  }
  out.push("end Graph.StatechartCases", "");
  return out.join("\n");
}
