// A fold that goes on from any earlier one is the fold from the first line. The node here is made to be hard on that: its
// timers fire over and over, some of its events are not legal where they land, its lines may be recorded out of step
// with the reader's clock, and it has an earlier table whose states read otherwise. Each key of a kept fold
// (models/graph-propagation, NoHead.cfg, NoMachine.cfg, NoClock.cfg) has a history here that goes wrong without it.

import assert from "node:assert/strict";
import { test } from "node:test";
import { none } from "../machine/kind-aspects.ts";
import { describe, type EventSpec, type Instant, type KindId, type NodeId, type NodeKind, type RegisteredKind } from "../machine/machine.ts";
import type { Line } from "../ports/timeline.ts";
import { fold, linesToOpen, planFold, type Folded } from "./fold.ts";

const T = (s: number): Instant => new Date(Date.UTC(2026, 0, 1) + s * 1000).toISOString() as Instant;
const after = (s: number) => (at: Instant): Instant => new Date(Date.parse(at) + s * 1000).toISOString() as Instant;
interface Jar { readonly did: readonly string[] }
type Events = { put: object; seal: object; warm: object; cool: object };
const does = (cls: "act" | "timer"): EventSpec<object> => ({ class: cls, by: cls === "act" ? { who: "anyone" } : { who: "system", id: "clock" }, agent: cls === "act" ? "hold" : "refuse", refuse_rule: cls === "act" ? null : "wrong-party", why: "it does", parse: () => ({ ok: true, value: {} }) });
/** Shut warms to open after `warms` seconds, and open cools back. Only an open one is sealed, which ends its timers until it is put again. */
const jar = (word: string, warms: number, more: Partial<NodeKind<"none" | "shut" | "open" | "sealed", Jar, Events>> = {}): NodeKind<"none" | "shut" | "open" | "sealed", Jar, Events> => ({
  id: "jar" as KindId, source: "events", visibility: none("public-to-box"), effects: none("no-outside-world"),
  states: {
    none: { stage: "absent" }, sealed: { stage: "done" },
    shut: { stage: "open", timers: [{ timer: "warming", fires: "warm", due: after(warms) }] },
    open: { stage: "open", timers: [{ timer: "cooling", fires: "cool", due: after(3) }] },
  },
  initial: { s: "none", data: { did: [] } },
  events: { put: does("act"), seal: does("act"), warm: does("timer"), cool: does("timer") },
  moves: [{ from: ["none", "sealed"], on: "put", to: "shut" }, { from: ["shut", "open"], on: "put", to: "same" }, { from: "open", on: "seal", to: "sealed" }, { from: "shut", on: "warm", to: "open" }, { from: "open", on: "cool", to: "shut" }],
  reduce: (data, e) => ({ did: [...data.did, `${word}-${e.kind}`] }),
  ...more,
});
const first = jar("old", 5), one = describe(first);
const two = describe(jar("new", 7, { version: 2, earlier: { kind: first, carry: (was: { s: string; data: unknown }) => ({ s: was.s as "shut", data: { did: [...(was.data as Jar).did, "carried"] } }) } as never }));
const holding = (kind: RegisteredKind | null) => ({ kinds: new Map<KindId, RegisteredKind>(kind ? [["jar" as KindId, kind]] : []) });

let made = 0;
/** A line as the door would land it, chained by nothing but its own name. */
const line = (seq: number, at: number, events: readonly (readonly [node: string, event: string])[], table: string): Line => ({
  seq, hash: (++made).toString(16).padStart(64, "0"), prev: null, recordedAt: T(at), nodeSeqs: {}, vocabulary: "", tableVersions: events.map(() => table),
  outcome: { _tag: "moved", events: events.map(() => ({ guardsHeld: [], overridden: [], timers: [] })) },
  envelope: { id: `e${seq}`, source: "a", time: T(at), actor: "ada", entryclass: "act", events: events.map(([node, event]) => ({ node, kind: "jar", event, seen: 0, override: null })), accepts: null, declines: null, payloadDigest: "", payload: "", traceparent: null, signature: "" },
} as unknown as Line);
const read = (held: Folded | null, lines: readonly Line[], kind: RegisteredKind | null, at: number): Folded => fold(planFold(held, lines, holding(kind), T(at)), () => [{ set: {}, removed: [] }], holding(kind));
const told = ({ nodes, tree, head, through }: Folded) => ({ head, through, tree, nodes: [...nodes].map(([id, { state, broken, fired }]) => ({ id, state, broken, fired })) });
const same = (held: Folded | null, lines: readonly Line[], kind: RegisteredKind | null, at: number): Folded => {
  const now = read(held, lines, kind, at);
  assert.deepEqual(told(now), told(read(null, lines, kind, at)));
  return now;
};

for (let seed = 1; seed <= 300; seed++) test(`a fold from any earlier one is the fold from the first line: history ${seed}`, () => {
  let r = seed * 104729, clock = 0, kind = one, lines: Line[] = [], held: Folded | null = null;
  const below = (n: number): number => { r = (r * 48271) % 2147483647; return r % n; };
  for (let step = 0; step < 40; step++) {
    clock += below(6) ? below(4) : 11;
    const what = below(20);
    if (what === 0) kind = two;
    // Now and then another history takes the place of the end of this one, as a restore from a copy does.
    if (what === 1 && lines.length > 3) lines = lines.slice(0, -1 - below(2));
    if (what !== 2) {
      // Another host's clock may be behind this one's or ahead of it, and record times still never go back.
      const last = lines.length ? (Date.parse(lines.at(-1)!.recordedAt) - Date.parse(T(0))) / 1000 : 0, at = Math.max(last, clock + (below(12) ? below(5) - 3 : 9));
      lines = [...lines, line(lines.length + 1, at, Array.from({ length: 1 + below(2) }, () => { const node = `jar/${below(3)}`, open = read(null, lines, kind, at).nodes.get(node as NodeId)?.state?.s === "open"; return [node, below(open ? 3 : 60) ? "put" : "seal"] as const; }), kind === two && below(8) ? two.machine : one.machine)];
    }
    // Several lines may land between two reads, and a read may be of a little earlier than the last.
    if (below(3) === 0) continue;
    held = same(held, lines, kind, Math.max(0, clock - (below(5) ? 0 : below(6))));
  }
});

test("a kind this release does not have is broken until a release has it", () => {
  const lines = [line(1, 0, [["jar/1", "put"]], one.machine)], without = same(null, lines, null, 1);
  assert.deepEqual([without.nodes.get("jar/1" as NodeId)!.state, without.nodes.get("jar/1" as NodeId)!.broken], [null, true]);
  assert.equal(same(without, lines, one, 1).nodes.get("jar/1" as NodeId)!.state!.s, "shut");
});

test("a fold that goes on opens the new lines and no other", () => {
  const lines = [line(1, 0, [["jar/1", "put"]], one.machine), line(2, 0, [["jar/2", "put"]], one.machine)], held = read(null, lines, one, 1), more = [...lines, line(3, 1, [["jar/1", "put"]], one.machine)];
  assert.deepEqual(linesToOpen(planFold(held, more, holding(one), T(2))).map((l) => l.seq), [3]);
  // At 5 both have warmed, so each is folded again, from its own lines.
  assert.deepEqual(linesToOpen(planFold(held, more, holding(one), T(5))).map((l) => l.seq), [1, 3, 2]);
});
