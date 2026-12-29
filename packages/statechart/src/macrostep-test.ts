import assert from "node:assert/strict";
import { initialConfig, legal, macrostep, partings, type Chart } from "./macrostep.ts";
import { accepted } from "./statechart-cases.ts";
// A run: compound `working` (history) with steps a -> b; `paused` outside it; `checks` parallel to `working` inside `live`.
type S = "root" | "live" | "working" | "a" | "b" | "fin" | "checks" | "c1" | "c2" | "c2done" | "paused" | "ended";
const chart: Chart<S, "next" | "pause" | "resume" | "pass" | "finish"> = {
  root: "root",
  states: {
    root: { type: "compound", parent: null, initial: "live" },
    live: { type: "parallel", parent: "root" },
    working: { type: "compound", parent: "live", initial: "a", history: "shallow" },
    a: { type: "atomic", parent: "working" }, b: { type: "atomic", parent: "working" }, fin: { type: "final", parent: "working" },
    checks: { type: "compound", parent: "live", initial: "c1" },
    c1: { type: "atomic", parent: "checks" }, c2: { type: "atomic", parent: "checks" }, c2done: { type: "final", parent: "checks" },
    paused: { type: "atomic", parent: "root" },
    ended: { type: "final", parent: "root" },
  },
  transitions: [
    { from: "a", on: "next", to: "b" },
    { from: "working", on: "next", to: "fin" },          // shallower: loses to a -> b
    { from: "b", on: "finish", to: "fin" },
    { from: "c1", on: "pass", to: "c2done" },
    { from: "live", on: "pause", to: "paused" },
    { from: "paused", on: "resume", to: "working", history: true },
    { from: "live", on: "done.live", to: "ended" },
  ],
};
const at = (m: ReturnType<typeof macrostep<S, string>>) => { assert.equal(m._tag, "Moved"); return m._tag === "Moved" ? m.cfg : (null as never); };
const set = (c: { active: ReadonlySet<S> }) => [...c.active].sort();
let cfg = initialConfig(chart);
assert.deepEqual(set(cfg), ["a", "c1", "checks", "live", "root", "working"]);      // parallel enters every region
assert.ok(legal(chart, cfg.active));
cfg = at(macrostep(chart, cfg, "next"));                                             // child wins over parent
assert.ok(cfg.active.has("b") && !cfg.active.has("fin"));
cfg = at(macrostep(chart, cfg, "pause"));
assert.deepEqual(set(cfg), ["paused", "root"]);                                      // children exit with their parent
cfg = at(macrostep(chart, cfg, "resume"));
assert.ok(cfg.active.has("b"), "history brings back b, not the initial a");
assert.ok(cfg.active.has("c1") && cfg.active.has("live"), "the other region of the parallel is entered too");
assert.ok(legal(chart, cfg.active));
cfg = at(macrostep(chart, cfg, "finish"));
assert.ok(cfg.active.has("fin") && cfg.active.has("live"), "one region done is not the parallel done");
cfg = at(macrostep(chart, cfg, "pass"));
assert.deepEqual(set(cfg), ["ended", "root"]);                                       // both regions done -> done.live -> ended, in one macrostep
assert.equal(macrostep(chart, cfg, "next")._tag, "NoTransition");
console.log("macrostep: 11 checks pass");
// A flat kind replays to the same status on both machines.
import { chartOf } from "./macrostep.ts";
const flat = { states: { open: {}, held: {}, closed: { absorbing: true as const } }, initial: "open" as const,
  moves: [{ from: ["open", "held"] as const, on: "close" as const, to: "closed" as const }, { from: "open" as const, on: "hold" as const, to: "held" as const }, { from: "held" as const, on: "hold" as const, to: "same" as const }] };
const fc = chartOf(flat);
let f = initialConfig(fc);
for (const ev of ["hold", "hold", "close"] as const) { const m = macrostep(fc, f, ev); assert.equal(m._tag, "Moved"); if (m._tag === "Moved") f = m.cfg; }
assert.deepEqual([...f.active].sort(), ["#", "closed"]);
console.log("chartOf: replay matches the flat table");
// Deep history remembers a leaf below a child compound: work > review > r2, pause, resume brings back r2 with review.
type D = "root" | "work" | "drafting" | "review" | "r1" | "r2" | "paused";
const deep: Chart<D, "go" | "next" | "pause" | "resume"> = { root: "root", states: {
  root: { type: "compound", parent: null, initial: "work" }, work: { type: "compound", parent: "root", initial: "drafting", history: "deep" },
  drafting: { type: "atomic", parent: "work" }, review: { type: "compound", parent: "work", initial: "r1" },
  r1: { type: "atomic", parent: "review" }, r2: { type: "atomic", parent: "review" }, paused: { type: "atomic", parent: "root" } },
  transitions: [{ from: "drafting", on: "go", to: "review" }, { from: "r1", on: "next", to: "r2" }, { from: "work", on: "pause", to: "paused" }, { from: "paused", on: "resume", to: "work", history: true }] };
let d = initialConfig(deep);
for (const ev of ["go", "next", "pause", "resume"] as const) { const m = macrostep(deep, d, ev); assert.equal(m._tag, "Moved"); if (m._tag === "Moved") d = m.cfg; }
assert.deepEqual([...d.active].sort(), ["r2", "review", "root", "work"]);
assert.ok(legal(deep, d.active));
console.log("deep history: a grandchild comes back with its parent");
// A chart whose done events never settle stops with NoEnd, never loops.
type L = "root" | "s" | "a" | "af" | "b" | "bf";
const loop: Chart<L, "go"> = { root: "root", states: {
  root: { type: "compound", parent: null, initial: "s" }, s: { type: "atomic", parent: "root" },
  a: { type: "compound", parent: "root", initial: "af" }, af: { type: "final", parent: "a" },
  b: { type: "compound", parent: "root", initial: "bf" }, bf: { type: "final", parent: "b" } },
  transitions: [{ from: "s", on: "go", to: "a" }, { from: "a", on: "done.a", to: "b" }, { from: "b", on: "done.b", to: "a" }] };
assert.equal(macrostep(loop, initialConfig(loop), "go")._tag, "NoEnd");
console.log("NoEnd: a chart that never settles is stopped");

// Two regions: the first region's leaf wins a conflict, however deep the other's source is (SCXML removeConflictingTransitions).
type R = "root" | "live" | "left" | "l1" | "right" | "deeper" | "d1" | "outA" | "outB";
const regions: Chart<R, "go"> = { root: "root", states: {
  root: { type: "compound", parent: null, initial: "live" }, live: { type: "parallel", parent: "root" },
  left: { type: "compound", parent: "live", initial: "l1" }, l1: { type: "atomic", parent: "left" },
  right: { type: "compound", parent: "live", initial: "deeper" }, deeper: { type: "compound", parent: "right", initial: "d1" }, d1: { type: "atomic", parent: "deeper" },
  outA: { type: "atomic", parent: "root" }, outB: { type: "atomic", parent: "root" } },
  transitions: [{ from: "d1", on: "go", to: "outB" }, { from: "l1", on: "go", to: "outA" }] };
const conflict = macrostep(regions, initialConfig(regions), "go");
assert.deepEqual(conflict._tag === "Moved" && [...conflict.cfg.active].sort(), ["outA", "root"]);
console.log("regions: document order decides a conflict, never depth");

// A plain move into a state that remembers starts it afresh; only a move to its history resumes it.
const afresh: Chart<D, "go" | "next" | "pause" | "resume"> = { ...deep, transitions: deep.transitions.map((t) => ({ from: t.from, on: t.on, to: t.to })) };
let g = initialConfig(afresh);
for (const ev of ["go", "next", "pause", "resume"] as const) { const m = macrostep(afresh, g, ev); assert.equal(m._tag, "Moved"); if (m._tag === "Moved") g = m.cfg; }
assert.deepEqual([...g.active].sort(), ["drafting", "root", "work"]);
console.log("history: a plain move does not resume");

// The three shapes on which XState and the standard part ways, each named by its row, and a chart with none.
const parted = (row: Chart<string, string>["transitions"][number]): readonly string[] => partings({ root: "root", states: {
  root: { type: "compound", parent: null, initial: "both" }, both: { type: "parallel", parent: "root" }, away: { type: "atomic", parent: "root" },
  left: { type: "compound", parent: "both", initial: "l1", history: "shallow" }, l1: { type: "atomic", parent: "left" }, l2: { type: "atomic", parent: "left" },
  right: { type: "compound", parent: "both", initial: "r1" }, r1: { type: "atomic", parent: "right" } },
  transitions: [{ from: "both", on: "leave", to: "away" }, { from: "l1", on: "next", to: "l2" }, { from: "r1", on: "next", to: "r1" }, { from: "left", on: "back", to: "l1", internal: true }, row] });
assert.deepEqual(parted({ from: "away", on: "resume", to: "left", history: true }), []);
assert.match(parted({ from: "l1", on: "cross", to: "r1" }).join(), /^the row l1 on cross goes to r1 across the regions of both/);
assert.match(parted({ from: "left", on: "cross", to: "l2" }).join(), /^the row left on cross goes to l2 across the regions of both/);
assert.match(parted({ from: "l2", on: "recall", to: "left", history: true }).join(), /^the row l2 on recall goes to the history of left, which l2 is in/);
assert.match(parted({ from: "l1", on: "leave", to: "l2" }).join(), /^l1 and both both have a row on leave, with a parallel state between them/);
console.log("shapes: the three on which XState and the standard differ are refused");

/**
 * The oracle: SCXML 1.0 Appendix D (https://www.w3.org/TR/scxml/), written procedure by procedure under the standard's
 * own names, for one external event. It shares no code with macrostep.ts. Seeded random charts must give the same
 * configuration, the same exit order, the same entry order and the same done events on both.
 */
type Any = Chart<string, string>;
type History = Map<string, readonly string[]>;
const appendixD = (c: Any, before: readonly string[], history: History, event: string): { configuration: string[]; steps: { exited: string[]; entered: string[]; done: string[] }[] } | "NoEnd" => {
  const node = (s: string) => c.states[s]!;
  const kids = (s: string) => Object.keys(c.states).filter((k) => node(k).parent === s);
  const doc: string[] = [];
  const visit = (s: string): void => { doc.push(s); kids(s).forEach(visit); };
  visit(c.root);
  const inDoc = (xs: Iterable<string>) => [...new Set(xs)].sort((a, b) => doc.indexOf(a) - doc.indexOf(b));
  const getProperAncestors = (s: string, to: string | null): string[] => { const out: string[] = []; for (let p = node(s).parent; p !== null && p !== to; p = node(p).parent) out.push(p); return out; };
  const isDescendant = (a: string, b: string) => getProperAncestors(a, null).includes(b);
  const isCompound = (s: string) => node(s).type === "compound";
  const isParallel = (s: string) => node(s).type === "parallel";
  const isAtomic = (s: string) => !isCompound(s) && !isParallel(s);
  const initialOf = (s: string): string => { const n = node(s); assert.ok(n.type === "compound"); return n.initial; };
  type T = Any["transitions"][number];
  const configuration = new Set(before);
  const getEffectiveTargetStates = (t: T): readonly string[] => (t.history ? history.get(t.to) ?? [initialOf(t.to)] : [t.to]);
  const getTransitionDomain = (t: T): string => (t.internal && isCompound(t.from) && getEffectiveTargetStates(t).every((s) => isDescendant(s, t.from)) ? t.from : getProperAncestors(t.from, null).filter(isCompound).find((anc) => getEffectiveTargetStates(t).every((s) => isDescendant(s, anc)))!);
  const computeExitSet = (ts: readonly T[]) => new Set(ts.flatMap((t) => [...configuration].filter((s) => isDescendant(s, getTransitionDomain(t)))));
  const selectTransitions = (name: string): T[] => {
    const enabled = new Set<T>();
    for (const state of inDoc(configuration).filter(isAtomic)) {
      loop: for (const s of [state, ...getProperAncestors(state, null)]) for (const t of c.transitions.filter((x) => x.from === s)) if (t.on === name && (t.when?.(configuration) ?? true)) { enabled.add(t); break loop; }
    }
    const filtered = new Set<T>();
    for (const t1 of enabled) {
      let preempted = false;
      const remove = new Set<T>();
      for (const t2 of filtered) if ([...computeExitSet([t1])].some((s) => computeExitSet([t2]).has(s))) { if (isDescendant(t1.from, t2.from)) remove.add(t2); else { preempted = true; break; } }
      if (!preempted) { for (const t3 of remove) filtered.delete(t3); filtered.add(t1); }
    }
    return [...filtered];
  };
  const isInFinalState = (s: string): boolean => (isCompound(s) ? kids(s).some((k) => node(k).type === "final" && configuration.has(k)) : isParallel(s) ? kids(s).every(isInFinalState) : false);
  const microstep = (ts: readonly T[]) => {
    const exited = inDoc(computeExitSet(ts)).reverse();
    for (const s of exited) {
      const n = node(s);
      if (n.type === "compound" && n.history) history.set(s, inDoc(configuration).filter((x) => (n.history === "deep" ? isAtomic(x) && isDescendant(x, s) : node(x).parent === s)));
    }
    for (const s of exited) configuration.delete(s);
    const toEnter = new Set<string>();
    const addDescendants = (s: string): void => {
      toEnter.add(s);
      if (isCompound(s)) addDescendants(initialOf(s));
      else if (isParallel(s)) for (const k of kids(s)) if (![...toEnter].some((x) => isDescendant(x, k))) addDescendants(k);
    };
    const addAncestors = (s: string, to: string | null) => {
      for (const anc of getProperAncestors(s, to)) { toEnter.add(anc); if (isParallel(anc)) for (const k of kids(anc)) if (![...toEnter].some((x) => isDescendant(x, k))) addDescendants(k); }
    };
    for (const t of ts) {
      if (t.history) { const held = getEffectiveTargetStates(t); held.forEach(addDescendants); held.forEach((s) => { addAncestors(s, t.to); }); } else addDescendants(t.to);
      for (const s of getEffectiveTargetStates(t)) addAncestors(s, getTransitionDomain(t));
    }
    const entered = inDoc(toEnter).filter((s) => !configuration.has(s));
    const done: string[] = [];
    for (const s of entered) {
      configuration.add(s);
      const parent = node(s).parent;
      if (node(s).type !== "final" || parent === null) continue;
      done.push(parent);
      const grandparent = node(parent).parent;
      if (grandparent !== null && isParallel(grandparent) && kids(grandparent).every(isInFinalState)) done.push(grandparent);
    }
    return { exited, entered, done };
  };
  const steps: ReturnType<typeof microstep>[] = [];
  const queue = [event];
  while (queue.length) {
    if (steps.length > 200) return "NoEnd";
    const ts = selectTransitions(queue.shift()!);
    if (!ts.length) continue;
    const step = microstep(ts);
    steps.push(step);
    queue.push(...step.done.map((s) => `done.${s}`));
  }
  return { configuration: inDoc(configuration), steps };
};

let charts = 0, steps = 0, resumed = 0, dones = 0;
for (let seed = 1; seed <= 3000; seed++) {
  let r = seed * 7919;
  const rnd = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 2 ** 32; };
  const pick = <X>(xs: readonly X[]): X => xs[Math.floor(rnd() * xs.length)]!;
  const states: Record<string, Any["states"][string]> = {};
  const grow = (id: string, parent: string | null, kind: "atomic" | "final" | "compound" | "parallel", level: number): void => {
    const names = Array.from({ length: 2 + Math.floor(rnd() * 2) }, (_, i) => `${id}${i}`);
    states[id] = kind === "compound" ? { type: kind, parent, initial: names[0]!, ...(rnd() < 0.5 ? { history: pick(["shallow", "deep"] as const) } : {}) } : { type: kind, parent };
    if (kind !== "compound" && kind !== "parallel") return;
    names.forEach((n, i) => { const x = rnd(); grow(n, id, level > 2 ? (i > 0 && kind === "compound" && x > 0.6 ? "final" : "atomic") : kind === "parallel" ? "compound" : x < 0.3 ? "compound" : x < 0.5 ? "parallel" : i > 0 && x > 0.75 ? "final" : "atomic", level + 1); });
  };
  grow("s", null, "compound", 0);
  const all = Object.keys(states).filter((s) => s !== "s");
  const from = all.filter((s) => states[s]!.type !== "final");
  const history = (to: string) => { const n = states[to]!; return n.type === "compound" && n.history !== undefined && rnd() < 0.6 ? { history: true as const } : {}; };
  const guard = () => { if (rnd() > 0.2) return {}; const s = pick(all); return { when: (cfg: ReadonlySet<string>) => cfg.has(s) }; };
  const transitions: Any["transitions"] = [
    ...Array.from({ length: all.length + 5 }, () => { const to = pick(all); return { from: pick(from), on: pick(["e1", "e2", "e3"]), to, ...history(to), ...(rnd() < 0.3 ? { internal: true as const } : {}), ...guard() }; }),
    ...from.filter((s) => states[s]!.type !== "atomic" && rnd() < 0.4).map((s) => { const to = pick(all); return { from: s, on: `done.${s}` as const, to, ...history(to) }; }),
  ];
  const c: Any = accepted({ root: "s", states, transitions });
  let ours = initialConfig(c);
  const held: History = new Map();
  charts++;
  for (let i = 0; i < 12; i++) {
    const ev = pick(["e1", "e2", "e3"]);
    const theirs = appendixD(c, [...ours.active], held, ev);
    const m = macrostep(c, ours, ev);
    if (theirs === "NoEnd" || m._tag === "NoEnd") break;
    if (m._tag === "NoTransition") { assert.equal(theirs.steps.length, 0, `seed ${seed}, event ${i}`); continue; }
    assert.deepEqual(m.trace, theirs.steps, `seed ${seed}, event ${i} (${ev})`);
    assert.deepEqual([...m.cfg.active].sort(), [...theirs.configuration].sort(), `seed ${seed}, event ${i} (${ev})`);
    assert.ok(legal(c, m.cfg.active), `seed ${seed}, event ${i} (${ev})`);
    steps++; dones += m.trace.reduce((n, t) => n + t.done.length, 0); resumed += held.size > 0 ? 1 : 0;
    ours = m.cfg;
  }
}
assert.ok(steps > 1000 && dones > 100 && resumed > 100, "the random charts reach histories and done events");
console.log(`Appendix D: ${charts} random charts, ${steps} macrosteps, ${dones} done events, all as the standard's own procedures give`);
