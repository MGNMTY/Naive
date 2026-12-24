// Long made-up histories of a whole business, each named by its seed so one that fails can be run again alone. People,
// an agent and outside systems act on every kind of node: nodes are joined and parted, relations said and taken back,
// drafts answered, data erased, effects fail or never answer, two acts race, and the process stops and starts again.
//
// What must hold is worked out here from the lines alone and from what the outside world counted, never by asking the
// kernel's own rules, so a rule that is wrong in both places is not agreed with.

import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Clock, Effect } from "effect";
import { TestClock } from "effect/testing";
import { look as read } from "../client/index.ts";
import { checkSaved, modelAt } from "../door/index.ts";
import type { Instant, NodeId } from "../machine/machine.ts";
import { Timeline, type Line } from "../ports/timeline.ts";
import type { World } from "../reads/index.ts";
import { at, outside, process, quiet, replayed, say, settle, storeOf, type Ask, type Business } from "./host.ts";
import type { Store } from "./store.ts";
import { STORES } from "./stores.ts";
import { studio, type Fields } from "./studio.ts";

const registry = await Effect.runPromise(studio);
const ADA = { actor: "ada", as: "act" } as const, BEN = { actor: "ben", as: "act" } as const;
const told = (w: World) => ({ own: [...w.own], broken: w.broken, fired: w.fired.map((f) => ({ ...f, after: f.after.seq })) });
/** The events of the studio only a person may make happen, and each of the kernel's own that is a person's. */
const PERSONS = new Set(["agree", "withdraw", "set", "change", "approve", "trust", "answer", "assert", "amend", "reject", "retract", "join", "part", "settle"]);
/** Every event the histories have to reach between them, or a rule they are there for was never asked. */
const REACHED = `contact: answer bill complain meet note trust
goal: change set
launch: approve draft pay seen
plan: agree withdraw write
relation: amend assert propose reject retract
run: ask fail finish lose owe resume start
same: join part propose reject settle`.split("\n").flatMap((l) => l.split(": ")[1]!.split(" ").map((e) => `${l.split(":")[0]}.${e}`));
interface Window { readonly from: string; readonly to: string | null }

/** Each event that moved something, oldest first. */
const movedIn = (lines: readonly Line[]) => lines.flatMap((l) => (l.outcome._tag === "moved" ? l.envelope.events.map((e) => ({ ...e, line: l })) : []));

const history = Effect.fnUntraced(function* (seed: number, dir: string, store: Store) {
  let r = (seed * 7919 + 1) * 48271 % 2147483647 * 48271 % 2147483647, day = 0, ids = 0;
  const below = (n: number): number => { r = (r * 48271) % 2147483647; return r % n; };
  const pick = <A,>(of: readonly A[]): A => of[below(of.length)]!;
  const world = outside(), b: Business = { dir, store, source: "acme", registry, world, block: 5 + below(20), every: 1 + below(9) };
  /** Who each contact was written down as seen by, which never changes after. Its name says which contact it is. */
  const withBen = new Set([1, 3]), contact = (i: number) => `contact/c${i}`, plan = (i: number) => `plan/p${i}`, launch = (i: number) => `launch/l${i}`;
  const seen = new Set<string>();

  /** The next thing somebody tries. Most of it is allowed at some point of a history and refused at another. */
  const next = Effect.fnUntraced(function* () {
    const v = yield* read(ADA), who = () => pick(["ada", "ada", "ben", "scout"]), i = below(5), j = below(5), pairId = `same/s${below(4)}`, rel = `relation/r${below(4)}`;
    const day0 = Date.parse("2026-01-01T00:00:00.000Z"), on = (d: number) => new Date(day0 + d * 86_400_000).toISOString(), valid = (): Window | null => (below(2) ? null : { from: on(day + pick([-5, 0, 3])), to: pick([null, on(day + 9)]) });
    const joinedNow = v.nodes("same").filter((n) => n.s === "joined");
    /** What a joined contact brought to the one kept, by the pair that brought it. */
    const brought = joinedNow.flatMap((n) => { const p = n.data["same"] as { kept: string; other: string }; return (v.node(p.kept)?.causes ?? []).flatMap((c) => (c.key.endsWith(`:${p.other}`) ? [{ on: n.id, key: c.key }] : [])); });
    if (v.waiting.length && below(3) === 0) { const d = pick(v.waiting); return { by: pick(["ada", "ben", "scout"]), on: "", event: "", declines: d.seq } satisfies Ask as Ask; }
    if (v.waiting.length && below(3) === 0) {
      const d = pick(v.waiting), [first, ...rest] = d.asks ?? [];
      if (first) return { by: "ada", on: first.node, event: first.event, set: first.set, accepts: d.seq, also: rest.map((a) => ({ on: a.node, event: a.event, set: a.set })) } as Ask;
    }
    // Half of the time somebody acts on what is there: a pair somebody suggested, a launch whose plan was agreed.
    const suggested = v.nodes("same").filter((n) => n.s === "proposed"), pair = suggested.length ? pick(suggested) : null, of = pair?.data["same"] as { kept: string; other: string } | undefined;
    const joined = of ? v.asOne(of.kept, of.other) : null, agreed = v.nodes("plan").filter((n) => n.s === "agreed"), known = v.nodes("contact"), inState = (kind: string, ...s: string[]) => v.nodes(kind).filter((n) => s.includes(n.s));
    const some = (from: readonly { readonly id: string }[], or: string) => (from.length && below(4) ? pick(from).id : or);
    if (below(2)) return pick<Ask>([
      { by: "ada", on: some(suggested, pairId), event: "join", set: { ...(pair && joined ? joined : { saw: { kept: "x", other: "x" }, differs: [] }) } },
      { by: who(), on: some(suggested, pairId), event: "join", set: { ...(joined ?? { saw: { kept: "x", other: "x" }, differs: [] }) } },
      { by: who(), on: pairId, event: "propose", set: { kept: some(known, contact(i)), other: some(known, contact(j)), why: "one address" } },
      { by: "ada", on: some(joinedNow, pairId), event: "part", set: { why: "two people after all", starts: [], leaves: [] } },
      ...(brought.length ? [pick(brought)].map(({ on, key }): Ask => ({ by: "ada", on, event: "settle", set: { settled: [key] } })) : [{ by: "ada", on: some(joinedNow, pairId), event: "settle", set: { settled: [plan(j)] } }]),
      { by: who(), on: some(inState("contact", "trusted", "reminded"), contact(i)), event: pick(["note", "bill", "complain", "answer"]) },
      { by: who(), on: launch(i), event: "draft", set: { plan: some(agreed, plan(j)), goal: "goal/budget", cost: below(40) } },
      { by: "ada", on: some(inState("launch", "draft"), launch(i)), event: "approve" },
      { by: who(), on: some(inState("launch", "approved"), launch(i)), event: "pay" },
      { by: "sync", on: some(inState("launch", "approved"), launch(i)), event: "seen" },
      { by: who(), on: some(inState("relation", "active"), rel), event: "amend", set: { valid: valid() } },
      { by: "ada", on: some(inState("relation", "active"), rel), event: "retract", set: { why: "not so" } },
    ]);
    return pick<Ask>([
      { by: who(), on: plan(i), event: pick(["write", "agree", "withdraw"]), set: { title: `Plan ${i}`, ...(below(4) === 0 ? { promises: [plan(j)] } : {}) } },
      { by: who(), on: "goal/budget", event: pick(["set", "change"]), set: { limit: below(100) } },
      { by: who(), on: launch(i), event: "draft", set: { plan: plan(j), goal: "goal/budget", cost: below(120) } },
      { by: who(), on: launch(i), event: pick(["approve", "pay"]), ...(below(5) === 0 ? { override: { guard: pick(["plan-agreed", "within-goal"]), reason: "we decided" } } : {}) } as Ask,
      { by: "sync", on: launch(i), event: "seen" },
      { by: who(), on: contact(i), event: "meet", set: { name: `name-${i}`, with: withBen.has(i) ? ["ada", "ben"] : ["ada"], ...(below(3) === 0 ? { needs: plan(j) } : {}) } },
      { by: who(), on: contact(i), event: pick(["note", "trust", "bill", "complain", "answer"]) },
      { by: who(), on: rel, event: "propose", set: { edge: "requires", dependent: `gate/g${below(3)}`, on: pick([plan(j), contact(j)]), valid: valid() } },
      { by: who(), on: rel, event: pick(["assert", "assert"]) },
      { by: who(), on: rel, event: pick(["retract", "reject"]), set: { why: "not so" } },
      { by: who(), on: rel, event: "amend", set: { valid: valid() } },
      { by: who(), on: pairId, event: "propose", set: { kept: contact(i), other: contact(j), why: "one address" } },
      { by: who(), on: pairId, event: "reject", set: { why: "two people" } },
      { by: who(), on: plan(i), event: "write", set: { title: "Both" }, also: [{ on: launch(i), event: "draft", set: { plan: plan(i) } }] } as Ask,
    ]);
  });

  /** What every reader and every line must keep to, whatever happened so far. */
  const holds = Effect.gen(function* () {
    const lines = yield* (yield* Timeline).lines, on = new Date(yield* Clock.currentTimeMillis).toISOString() as Instant;
    const world0 = yield* replayed(lines, on);
    assert.deepEqual(told(yield* modelAt(lines, on)), told(world0));
    const moved = movedIn(lines), ada = yield* read(ADA), ben = yield* read(BEN);
    for (const [k, l] of lines.entries()) { assert.equal(l.seq, k + 1); assert.ok(k === 0 || lines[k - 1]!.recordedAt <= l.recordedAt, `line ${l.seq} is recorded before the one it follows`); }
    for (const e of moved) if (e.line.envelope.entryclass === "draft") assert.ok(!PERSONS.has(e.event), `an agent did ${e.event} on ${e.node}`);
    // A draft gets one answer, and only a person's accept moves what it asked.
    const answered = lines.flatMap((l) => l.envelope.accepts ?? l.envelope.declines ?? []);
    assert.equal(new Set(answered).size, answered.length, "a draft was answered twice");
    for (const l of lines) if (l.envelope.accepts !== null) assert.equal(l.envelope.entryclass, "act");
    for (const w of ada.waiting) assert.ok(!answered.includes(w.seq));
    // What was read of nobody, and what was erased, is in nothing anyone reads.
    const bens = JSON.stringify([[...ben.own], ben.waiting, ["contact", "plan", "launch", "relation", "same", "gate"].map((k) => ben.nodes(k))]);
    for (let i = 0; i < 5; i++) if (!withBen.has(i)) assert.ok(!bens.includes(`name-${i}`), `ben reads contact ${i}`);
    const all = bens + JSON.stringify([[...ada.own], ada.waiting, ada.nodes("contact")]);
    for (const gone of world.erased) assert.ok(!all.includes(gone), `${gone} was erased and is still read`);
    // A contact joined to another reads as it, whichever name is asked for, and a parted one as itself.
    const last = new Map<string, { kept: string; other: string; on: boolean }>();
    for (const e of moved) if (e.kind === "same") {
      const said = ada.node(e.node)?.data as { same?: { kept: string; other: string } } | undefined;
      if (said?.same && e.event !== "propose") last.set(e.node, { ...said.same, on: e.event === "join" || e.event === "settle" });
    }
    const other = new Map([...last.values()].flatMap((p) => (p.on ? [[p.other, p.kept]] : [])));
    for (const [from, to] of other) { assert.ok(!other.has(to), `${from} is joined to ${to}, which is itself joined to another`); assert.deepEqual(ada.node(from), ada.node(to)); }
    for (const n of ada.nodes("contact")) if (!other.has(n.id)) assert.equal(ada.node(n.id)!.id, n.id);
    // A gate is open when everything it needs is done, by the relations people said and did not take back, in the time they said.
    const standing = new Map<string, boolean>();
    for (const e of moved) if (e.kind === "relation") standing.set(e.node, e.event === "assert" || (e.event === "amend" && standing.get(e.node) === true));
    const said = [...standing].flatMap(([id, on]) => (on ? [(world0.own.get(id as NodeId)!.data as Record<string, unknown>)["related"] as { dependent: string; on: string; valid: Window | null }] : []));
    for (const g of ada.nodes("gate")) {
      const needs = said.filter((x) => x.dependent === g.id && (x.valid === null || (x.valid.from <= on && (x.valid.to === null || on < x.valid.to)))).map((x) => x.on);
      assert.equal(g.s, needs.every((x) => ada.node(x)?.stage === "done") ? "open" : "locked", `${g.id} needs ${needs.join(", ")}`);
    }
    // Money leaves at most once for each time somebody asked for it.
    assert.ok(world.spent <= moved.filter((e) => e.event === "pay" || e.event === "bill").length, `spent ${world.spent} times`);
    for (const e of moved) seen.add(`${e.kind}.${e.event}`);
    return lines;
  });

  for (let start = 0; start < 4; start++) {
    if (below(4) === 0) yield* storeOf(b).save(b.dir, null);
    yield* process(b, Effect.gen(function* () {
      yield* at(day); yield* settle();
      if (start === 0) yield* say({ by: "ada", on: "goal/budget", event: "set", set: { limit: 50 + below(100) } });
      // Every fourth history begins where chance alone seldom gets: a launch paid for and live, and a pair joined, settled and parted.
      if (start === 0 && seed % 4 === 0) {
        const ada = (on: string, event: string, set: Fields = {}) => say({ by: "ada", on, event, set });
        yield* ada(plan(0), "write"); yield* ada(plan(0), "agree"); yield* ada(launch(0), "draft", { plan: plan(0), goal: "goal/budget", cost: 5 }); yield* ada(launch(0), "approve"); yield* ada(launch(0), "pay"); yield* say({ by: "sync", on: launch(0), event: "seen" });
        for (const i of [0, 1]) { yield* ada(contact(i), "meet", { name: `name-${i}`, with: withBen.has(i) ? ["ada", "ben"] : ["ada"] }); yield* ada(contact(i), "trust"); }
        yield* ada(contact(1), "complain"); yield* ada("same/s0", "propose", { kept: contact(0), other: contact(1), why: "one address" });
        yield* ada("same/s0", "join", { ...(yield* read(ADA)).asOne(contact(0), contact(1))! }); yield* ada("same/s0", "settle", { settled: [`anomaly:a complaint:${contact(1)}`] });
        yield* ada("same/s0", "part", { why: "two people after all", starts: [], leaves: [] });
      }
      for (let step = 0; step < 30; step++) {
        const what = below(24);
        if (what === 0) { day += pick([1, 11, 31]); yield* at(day); yield* settle(); }
        if (what === 1 && below(3) === 0) world.erased.add(`name-${below(5)}`);
        if (what < 5) for (const call of ["post", "email", "charge", "receipt"]) world.behave[call] = pick(["ok", "ok", "no", "lost", "hangs", "vanishes"]);
        const ask = yield* next(), was = (yield* (yield* Timeline).lines).length;
        if (below(6) === 0) yield* Effect.all([say(ask), say(yield* next())], { concurrency: "unbounded" });
        else {
          const id = `x${seed}-${++ids}`, seenNow = pick([undefined, undefined, undefined, 0, 1]), sent = { ...ask, id, ...(seenNow === undefined ? {} : { seen: seenNow }) } as Ask, a = yield* say(sent);
          if (a.is === "Refused") assert.ok(!(yield* (yield* Timeline).lines).some((l) => l.envelope.id === id), "a refusal left a line");
          // An act that landed and is sent again is answered as it was.
          if (a.seq > 0 && seenNow !== undefined) assert.equal((yield* say(sent)).seq, a.seq);
        }
        assert.ok((yield* (yield* Timeline).lines).length >= was);
        yield* holds;
      }
      if (below(2)) yield* quiet;
    }));
  }
  // Once the world answers again and time has passed, no work is left hanging.
  for (const call of ["post", "email", "charge", "receipt"]) world.behave[call] = "ok";
  day += 400;
  return yield* process(b, Effect.gen(function* () {
    yield* at(day); yield* settle(); yield* quiet; yield* holds;
    assert.deepEqual(yield* checkSaved(), []);
    return { lines: (yield* (yield* Timeline).lines).length, seen };
  }));
});

const SEEDS = Number(globalThis.process.env["SEEDS"] ?? 16), FROM = Number(globalThis.process.env["FROM"] ?? 1), did = new Set<string>();
for (const store of STORES) for (let seed = FROM; seed < FROM + SEEDS; seed++) test(`a long history keeps every promise at every step, over ${store.named}: history ${seed}`, async () => {
  const dir = mkdtempSync(join(tmpdir(), "kernel-long-"));
  try { const h = await Effect.runPromise(history(seed, dir, store).pipe(Effect.provide(TestClock.layer()), Effect.scoped) as Effect.Effect<{ lines: number; seen: Set<string> }, unknown>); for (const e of h.seen) did.add(e); assert.ok(h.lines > 5); }
  finally { rmSync(dir, { recursive: true }); }
});
test("between them the histories reach every event", () => {
  if (globalThis.process.env["SEEDS"] === undefined) assert.deepEqual(REACHED.filter((e) => !did.has(e)), []);
  else console.log("not reached:", REACHED.filter((e) => !did.has(e)).join(" "));
});
