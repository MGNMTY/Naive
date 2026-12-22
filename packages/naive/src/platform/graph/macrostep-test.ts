import assert from "node:assert/strict";
import { initialConfig, legal, macrostep, type Chart } from "./macrostep.ts";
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
import { fromFlat } from "./macrostep.ts";
const flat = { states: { open: {}, held: {}, closed: { absorbing: true as const } }, initial: "open" as const,
  moves: [{ from: ["open", "held"] as const, on: "close" as const, to: "closed" as const }, { from: "open" as const, on: "hold" as const, to: "held" as const }, { from: "held" as const, on: "hold" as const, to: "same" as const }] };
const fc = fromFlat(flat);
let f = initialConfig(fc);
for (const ev of ["hold", "hold", "close"] as const) { const m = macrostep(fc, f, ev); assert.equal(m._tag, "Moved"); if (m._tag === "Moved") f = m.cfg; }
assert.deepEqual([...f.active].sort(), ["closed", "kind"]);
console.log("fromFlat: replay matches the flat table");
