// Long made-up histories over the whole host, each step held to an oracle that shares no code with the runtime
// (random-histories-oracle.ts). People, an agent and an outside system act legally and not, one at a time and at once.
// Calls to the world fail, lose their answer or are down. Time passes over deadlines, people are erased, the process
// dies in the middle of its work, and its saved state is deleted, damaged or put back from an earlier day.
//
//   node packages/kernel/src/scenarios/random-histories-test.ts                       the committed seeds, about a minute
//   node packages/kernel/src/scenarios/random-histories-test.ts --from 1000 --minutes 1    as many seeds as fit
//   node packages/kernel/src/scenarios/random-histories-test.ts --from 1017 --seeds 1 --say    one seed, step by step
//   node packages/kernel/src/scenarios/random-histories-test.ts --these '[{"what":"act","r":7}]' --say    the steps a failure printed
//
// A history that fails is run again with steps left out until no step can go, and the short one is what the failure
// says. Files are really read and written, so a history that turns on a race may need more than one run to fail again.

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { parseArgs } from "node:util";
import { Clock, Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { look as read } from "../client/index.ts";
import { provesKept } from "../client/kept.ts";
import { admit, checkSaved, modelAt, receiptKey } from "../door/index.ts";
import { act, layer, Lost, NotDone, perform, settle } from "../durable/durable.ts";
import type { Instant, NodeId } from "../machine/machine.ts";
import { Timeline, type Envelope } from "../ports/timeline.ts";
import type { Read, Reader } from "../reads/index.ts";
import type { RunKey } from "../runs/run-key.ts";
import { at, envelope, look, outside, process, replayed, savedPath, type Ask, type Business } from "./host.ts";
import {
  alike, chainWrong, erasedBy, gatesIn, isOver, linesIn, linesWrong, messagesWrong, openDraft, passedWhileJoined, rangName, readAs, readingOf, readingWith, runsWrong, seenBy, standAfter, stuckIn, thingOf, verdict,
  type Asked, type Did, type Files, type Json, type RawLine, type Stand,
} from "./random-histories-oracle.ts";
import { Announce, Bank, Mail, Pay, Site, studio, type Fields } from "./studio.ts";

/** The seeds the committed run takes, and how many steps each history has. */
const FROM = 1, SEEDS = 40, STEPS = 45;
/** How long a failing history is made shorter, and how long one history may take. */
const SHRINK_MS = 90_000, ONE_MS = 60_000;

const registry = await Effect.runPromise(studio);
const ada: Reader = { actor: "ada", as: "act" };
const people = ["zora", "priya", "ann", "ben"] as const;

// ---------------------------------------------------------------- chance

/** A step of a history: what happens, and the number every choice inside it is drawn from, so leaving one step out changes no other. */
interface Step { readonly what: What; readonly r: number }
const WEIGHTS = { act: 30, both: 5, again: 3, world: 5, pass: 7, start: 5, wait: 6, erase: 1, saved: 2 } as const;
type What = keyof typeof WEIGHTS;
const chance = (seed: number) => {
  let r = (seed % 2147483646) + 1;
  const below = (n: number): number => { r = (r * 48271) % 2147483647; return r % n; };
  below(2); below(2);
  return { below, pick: <A,>(of: readonly A[]): A => of[below(of.length)]!, in: (percent: number): boolean => below(100) < percent };
};
type Chance = ReturnType<typeof chance>;
const stepsOf = (seed: number, n = STEPS): readonly Step[] => {
  const c = chance(seed * 7919), all = Object.entries(WEIGHTS).flatMap(([what, w]) => Array.from({ length: w }, () => what as What));
  return Array.from({ length: n }, () => ({ what: c.pick(all), r: c.below(2_000_000_000) }));
};

// ---------------------------------------------------------------- the outside world

/**
 * How the world takes a call. `no`: declined. `lost`: it happens and the answer never comes. `gone`: it never happens and
 * the answer never comes. `hangs` and `vanishes` are the same two, and the call never returns. `late`: the call never
 * returns, the world cannot say yet when it is asked, and then it happens. `down`: nothing happens, and it cannot say.
 */
type How = "ok" | "no" | "lost" | "gone" | "hangs" | "vanishes" | "late" | "down" | "breaks";
interface Outworld { readonly how: Record<string, How>; readonly log: Did[]; readonly wires: Map<string, number>; lines: () => number; say: boolean }
const turn = Effect.promise(() => new Promise((done) => setTimeout(done, 0)));
const bodiesOf = (w: Outworld, shared: Business["world"]) => {
  const wrote = (what: Did["what"], step: string, key: RunKey) => Effect.sync(() => { if (w.say) console.log(`      ${step} ${what} for ${key.node}, try ${key.attempt ?? 1} (${w.how[step] ?? "ok"})`); w.log.push({ what, step, key, lines: w.lines() }); });
  const stands = (step: string, key: RunKey): boolean => w.log.reduce((n, d) => n + (d.step === step && alike(d.key, key) ? (d.what === "did" ? 1 : d.what === "undone" ? -1 : 0) : 0), 0) > 0;
  const call = Effect.fnUntraced(function* (step: string, key: RunKey) {
    const how = w.how[step] ?? "ok", wire = `${step} ${JSON.stringify(key)}`;
    yield* wrote("called", step, key); yield* turn;
    if (how === "no") { yield* wrote("declined", step, key); return yield* new NotDone({ why: `${step} was declined` }); }
    if (how === "gone" || how === "down") return yield* new Lost({ why: "the line dropped" });
    if (how === "breaks") return yield* Effect.die("the library broke");
    if (how === "vanishes") return yield* Effect.never;
    if (how === "late") { w.wires.set(wire, 2); return yield* Effect.never; }
    yield* wrote("did", step, key); yield* turn;
    if (how === "hangs") return yield* Effect.never;
    if (how === "lost") return yield* new Lost({ why: "the line dropped" });
  });
  const happened = Effect.fnUntraced(function* (step: string, key: RunKey) {
    const wire = `${step} ${JSON.stringify(key)}`, left = w.wires.get(wire);
    yield* wrote("asked", step, key); yield* turn;
    if (w.how[step] === "down") return null;
    if (left !== undefined && left > 0) { w.wires.set(wire, left - 1); return null; }
    if (left === 0) { w.wires.delete(wire); yield* wrote("did", step, key); }
    return stands(step, key);
  });
  const step = (name: string, key: RunKey) => ({ name, run: call(name, key), happened: happened(name, key), undo: "stays" as const });
  const undo = (name: string, key: RunKey) => Effect.gen(function* () { yield* turn; if (stands(name, key)) yield* wrote("undone", name, key); yield* turn; });
  return Layer.mergeAll(layer,
    perform(Announce, Effect.fnUntraced(function* (key, does) { yield* does({ ...step("post", key), undo: undo("post", key) }); yield* does(step("email", key)); })),
    perform(Pay, Effect.fnUntraced(function* (key, does) { yield* does(step("charge", key)); yield* does(step("receipt", key)); })),
  ).pipe(Layer.provide(Layer.mergeAll(Layer.succeed(Site, shared), Layer.succeed(Mail, shared), Layer.succeed(Bank, shared))));
};

// ---------------------------------------------------------------- one history

/** Where a history is: the business, the world, and everything the steps remember. */
interface History {
  readonly b: Business; readonly other: Business; readonly w: Outworld; readonly down: Set<string>;
  readonly sent: { readonly e: Envelope; readonly how: "act" | "admit" }[]; readonly forged: Set<string>;
  /** For the id of each join, what its person had read of the two. */
  readonly saw: Map<string, Asked["saw"]>;
  /** What a person read of two contacts a while ago. */
  readonly old: { readonly pair: string; readonly said: Json; readonly saw: NonNullable<Asked["saw"]> }[];
  /** Every word said of a person, with whom it is about. */
  readonly words: Map<string, string>;
  /** Copies of the saved state as it was. */
  readonly saves: string[];
  readonly texts: Map<string, string>; readonly opened: Map<string, ReturnType<ReturnType<typeof readingWith>["parts"]>>;
  checked: number; say: boolean;
}
/** The files of a folder now. Line files are never written again, so each is read once. */
const filesOf = (dir: string, texts: Map<string, string> = new Map()): Files => {
  for (let tries = 0; ; tries++) {
    try {
      return new Map(readdirSync(dir).filter((n) => /\.(json|segment|key|destroyed)$/.test(n) && !n.startsWith(".")).map((n) => {
        const text = texts.get(`${dir}/${n}`) ?? readFileSync(join(dir, n), "utf8");
        if (/\.(json|segment)$/.test(n)) texts.set(`${dir}/${n}`, text);
        return [n, text];
      }));
    } catch (e) { if (tries > 50) throw e; } // A line's file went into its segment between the listing and the read.
  }
};
/** Every line there is. A folder listed while a block takes the place of its lines may show neither, so one with a gap is listed again. A gap that stays is a fault. */
const rawOf = (h: History, b: Business = h.b): readonly RawLine[] => {
  for (let tries = 0; ; tries++) { const lines = linesIn(filesOf(b.dir, h.texts)); if (tries > 50 || (lines.at(-1)?.seq ?? 0) === lines.length) return lines; }
};
const readingOfAll = (h: History, raw: readonly RawLine[], b: Business = h.b) => readingWith(filesOf(b.keys), raw, h.opened);
/** The time a line that lands now is recorded at. */
const timeAfter = (now: number, lines: readonly RawLine[]): number => Math.max(now, Date.parse(lines.at(-1)?.recordedAt ?? "") || 0);
const standNow = Effect.fnUntraced(function* (h: History) { const raw = rawOf(h); return standAfter(raw, timeAfter(yield* Clock.currentTimeMillis, raw), readingOfAll(h, raw)); });

/** Lets the work under way go as far as it can without time passing. */
const idle = Effect.fnUntraced(function* (h: History, still = 10) {
  let was = "", same = 0;
  for (let i = 0; i < 600 && same < still; i++) {
    yield* turn; for (let y = 0; y < 5; y++) yield* Effect.yieldNow;
    const now = `${readdirSync(h.b.dir).length} ${readdirSync(h.other.dir).length} ${h.w.log.length}`;
    same = now === was ? same + 1 : 0; was = now;
  }
});

// ---------------------------------------------------------------- what somebody asks

/** One event somebody asks for, with the fields it takes away, which the host's own asks never do. */
interface Want extends Ask { readonly removed?: readonly string[]; readonly saw?: Asked["saw"] }
const alsoOf = (a: Want): readonly Want[] => [a, ...(a.also ?? []) as readonly Want[]];

const oneAsk = Effect.fnUntraced(function* (h: History, st: Stand, c: Chance, id: string) {
  const by = c.pick(["ada", "ada", "ada", "ben", "ben", "scout", "scout", "scout", "sync"]), i = c.below(4);
  const plan = `plan/${c.below(5)}`, launch = `launch/${i}`, contact = `contact/${i}`, client = `client/${c.below(3)}`, relation = `relation/${c.below(3)}`, goal = c.pick(["goal/budget", "goal/budget", "goal/team"]);
  const word = (person: string): string => { const w = `w-${id}-${c.below(1_000)}`; h.words.set(w, person); return w; };
  const whose = (node: string, name?: string): string => name ?? String(thingOf(st, node).data["name"] ?? thingOf(st, node).person ?? "");
  const note = (node: string): Fields => { const name = c.in(35) || thingOf(st, node).s === "absent" ? c.pick(people) : undefined; return { ...(name ? { name } : {}), says: word(whose(node, name)) }; };
  const readers = () => c.pick([["ada"], ["ada", "ben"], ["ada", "scout"], ["ben"]]);
  const what = c.below(100);
  if (what < 8) return { by, on: goal, event: c.pick(["set", "change"]), set: { limit: c.below(100) } };
  if (what < 20) return { by, on: plan, event: c.pick(["write", "write", "agree", "agree", "withdraw"]), set: c.in(50) ? { title: `t${c.below(9)}`, ...(c.in(35) ? { promises: [`plan/${c.below(5)}`] } : {}) } : {} };
  if (what < 27) return { by, on: launch, event: "draft", set: { plan, goal, cost: c.below(100) } };
  if (what < 38) return { by, on: launch, event: "approve", ...(c.in(20) ? { override: { guard: c.pick(["plan-agreed", "within-goal", "no-such-guard"]), reason: "on paper" } } : {}), ...(c.in(10) ? { set: { cost: c.below(100) } } : {}) };
  if (what < 46) return { by, on: launch, event: "pay" };
  if (what < 49) return { by: c.pick(["sync", "sync", by]), on: launch, event: c.pick(["seen", "seen", "seen", "lapse"]) };
  if (what < 54) return { by, on: contact, event: "meet", set: { ...note(contact), with: readers() } };
  if (what < 63) { const event = c.pick(["trust", "note", "bill", "bill", "complain", "answer", "remind"]); return { by, on: contact, event, set: event === "note" ? { ...note(contact), ...(c.in(20) ? { with: readers() } : {}), ...(c.in(20) ? { needs: plan } : {}) } : {} }; }
  if (what < 70) return { by, on: client, event: "note", set: note(client) };
  if (what < 76) return { by, on: "partner/other", event: c.pick(["know", "tell", "tell"]), set: thingOf(st, "partner/other").s === "absent" ? { business: "other" } : { text: `m-${id}` } };
  if (what < 84) {
    const on = c.pick([plan, launch, contact, client, goal, "partner/other", "gate/0", "invoice/1"]), about = on === contact || on === client;
    return { by, on, event: c.pick(["amend", "revise"]), set: c.in(75) ? (about ? { says: word(whose(on)) } : on === launch ? { cost: c.below(100) } : { title: `t${c.below(9)}` }) : {}, removed: c.in(40) ? [c.pick(["title", "says", "cost", "plan", "goal", "promises", "needs"])] : [] };
  }
  if (what < 91) {
    const event = c.pick(["propose", "assert", "assert", "retract", "reject"]);
    return { by, on: relation, event, set: event === "propose" ? { edge: "requires", dependent: c.pick(["gate/0", "gate/1", launch]), on: plan, valid: null } : event === "assert" ? {} : { why: "no longer" } };
  }
  const s = `same/${c.below(3)}`, held = thingOf(st, s), pair = held.data["same"] as { kept: string; other: string } | null;
  const event = c.pick(held.s === "joined" ? ["part", "part", "settle", "join"] : held.s === "proposed" ? ["join", "join", "join", "reject", "part"] : ["propose"]);
  if (event === "propose" || !pair) return { by, on: s, event, set: { kept: contact, other: `contact/${(i + 1 + c.below(3)) % 4}`, why: "one address" } };
  if (event === "reject") return { by, on: s, event, set: { why: "two people" } };
  if (event === "settle") return { by, on: s, event, set: { settled: [c.pick([`anomaly:a complaint:${pair.other}`, "plan/1"])] } };
  if (event === "part") { const passed = held.s === "joined" ? passedWhileJoined(st, s) : [], starts = passed.filter(() => c.in(50)); return { by, on: s, event, set: { why: "two after all", starts, leaves: c.in(20) ? [] : passed.filter((p) => !starts.includes(p)) } }; }
  const old = c.in(20) ? h.old.findLast((o) => o.pair === `${pair.kept} ${pair.other}`) : undefined, view = yield* read(ada), fresh = view.asOne(pair.kept, pair.other);
  const saw = { kept: readingOf(st, pair.kept), other: readingOf(st, pair.other) }, said = old?.said ?? (fresh === null ? { saw: { kept: "x", other: "x" }, differs: [] } : { ...fresh });
  if (fresh !== null) h.old.push({ pair: `${pair.kept} ${pair.other}`, said: { ...fresh }, saw });
  return { by, on: s, event, set: c.in(10) ? { ...said, differs: [] } : said, saw: old?.saw ?? (fresh === null ? undefined : saw) };
});

/** What somebody asks of a run, or of a draft that waits. */
const onRunOrDraft = (st: Stand, c: Chance): Want | null => {
  const drafts = st.lines.filter((l) => l.outcome._tag === "held"), runs = [...st.things].filter(([id, t]) => id.startsWith("run/") && (!isOver("run", t.s) || c.in(10)));
  const by = c.pick(["ada", "ada", "ben", "scout"]);
  if (drafts.length && (c.in(50) || !runs.length)) {
    const l = c.pick(drafts.slice(-4)), [e, ...more] = l.envelope.events.map((x, i): Want => { const change = st.reading.parts(l)[i]!.change; return { by, on: x.node, event: x.event, ...(change === "erased" ? {} : { set: change.set, removed: change.removed }) }; });
    if (!e) return null;
    return c.in(30) ? { ...e, declines: l.seq } : { ...e, ...(more.length ? { also: more } : {}), accepts: c.in(90) ? l.seq : c.below(st.lines.length + 2) };
  }
  if (!runs.length) return null;
  const [on, { s }] = c.pick(runs), usual = { held: ["approve", "approve", "cancel"], failed: ["retry", "retry", "retry", "settle"], running: ["cancel"], reconciling: ["cancel"], unknown: ["cancel"], pending: ["cancel"] }[s];
  return { by, on, event: c.pick(c.in(85) && usual ? usual : ["approve", "cancel", "retry", "settle", "finish", "start"]) };
};

const askedOf = (h: History, e: Envelope, a: Want): Asked => {
  const asks = e.events.length ? alsoOf(a) : [];
  return { envelope: e, changes: asks.map((x) => ({ set: x.set ?? {}, removed: x.removed ?? [] })), saw: h.saw.get(e.id) };
};
/** An envelope for what somebody asks, signed on what they read, which now and then is out of date. */
const signed = (h: History, st: Stand, c: Chance, a: Want, id: string): { readonly a: Want; readonly e: Envelope } => {
  const behind = c.in(12) ? 1 : 0, all = alsoOf(a).map((x) => ({ set: x.set ?? {}, removed: x.removed ?? [] }));
  if (a.saw) h.saw.set(id, a.saw);
  return { a, e: envelope({ ...a, id }, (node) => Math.max(0, thingOf(st, node).events - behind), "acme", all) };
};
/** Draws asks until one would land, most of the time, so that a history gets somewhere and still meets every refusal. */
const draw = Effect.fnUntraced(function* (h: History, st: Stand, c: Chance, id: string) {
  const legal = c.in(75);
  let last: ReturnType<typeof signed> | null = null;
  for (let i = 0; i < 25; i++) {
    let a: Want = (c.in(22) ? onRunOrDraft(st, c) : null) ?? (yield* oneAsk(h, st, c, `${id}.${i}`));
    if (a.accepts === undefined && a.declines === undefined && !a.on.startsWith("same/") && c.in(14)) {
      const more: Want[] = [];
      for (let k = 0; k < 1 + c.below(2); k++) more.push({ ...(yield* oneAsk(h, st, c, `${id}.${i}.${k}`)), by: a.by });
      a = { ...a, also: more.filter((x) => c.in(5) || !x.on.startsWith("same/")) };
    }
    last = signed(h, st, c, a, id);
    if (!legal || ["moved", "held"].includes(verdict(st, askedOf(h, last.e, a), "acme").answer)) return last;
  }
  return last!;
});

/** Sends it, and holds the answer to what the oracle says of the lines there were, or were by the time it was answered. */
const send = Effect.fnUntraced(function* (h: History, a: Want, e: Envelope, as: "new" | "again" | "reused" | "forged", how: "act" | "admit" = "act") {
  const before = rawOf(h).length, now = yield* Clock.currentTimeMillis;
  const got = yield* (how === "act" ? act(e) : admit(e)).pipe(
    Effect.map((x) => ({ is: x.outcome._tag === "refused" ? "refused line" : x.outcome._tag, seq: x.seq, why: "", kept: x })),
    Effect.catchTag("Refused", (x) => Effect.succeed({ is: "refused", seq: 0, why: `${x.rule}: ${x.message}`, kept: null })),
    Effect.catchTags({ SubjectMoved: (x) => Effect.succeed({ is: "SubjectMoved", seq: 0, why: x.node, kept: null }), DraftAnswered: () => Effect.succeed({ is: "DraftAnswered", seq: 0, why: "", kept: null }), IdReused: () => Effect.succeed({ is: "IdReused", seq: 0, why: "", kept: null }), Unsigned: (x) => Effect.succeed({ is: "Unsigned", seq: 0, why: x.why, kept: null }) }),
  );
  const raw = rawOf(h), told = `${e.actor} ${alsoOf(a).map((x) => `${x.event} ${x.on}`).join(" and ")}${e.accepts === null ? "" : ` accepts ${e.accepts}`}${e.declines === null ? "" : ` declines ${e.declines}`} (${e.id})`;
  if (h.say) console.log(`    ${told}: ${got.is} ${got.seq || got.why}`);
  if (got.kept) {
    assert.ok(provesKept(e, got.kept, yield* receiptKey), `${told}: its receipt does not prove line ${got.seq}`);
    assert.equal(raw[got.seq - 1]?.envelope.id, e.id, `${told}: line ${got.seq} is another act`);
  }
  if (as === "forged") return void assert.equal(got.is, "Unsigned", `${told}: ${got.is} though another signed it`);
  if (as === "reused") return void assert.equal(got.is, "IdReused", `${told}: ${got.is} though its id was taken`);
  const had = raw.find((l) => l.envelope.id === e.id && l.seq <= before);
  if (as === "again" && had) return void assert.deepEqual([got.seq, raw.filter((l) => l.envelope.id === e.id).length], [had.seq, 1], `${told}: sent again it is another line`);
  h.sent.push({ e, how });
  if (got.kept) return; // Its line is held to the lines before it, with every other line.
  const reading = readingOfAll(h, raw), wants = Array.from({ length: raw.length - before + 1 }, (_, i) => { const lines = raw.slice(0, before + i); return verdict(standAfter(lines, timeAfter(now, lines), reading), askedOf(h, e, a), "acme"); });
  assert.ok(wants.some((w) => w.answer === got.is), `${told}: the door said ${got.is} (${got.why}) and must say ${wants.map((w) => `${w.answer} (${w.why})`).join(" or ")}`);
});

// ---------------------------------------------------------------- what is asserted after every step

const told = (w: Read) => ({ own: [...w.own], people: [...w.people], wordless: [...w.wordless], broken: w.broken, fired: w.fired.map((f) => ({ ...f, after: f.after.seq })), quiet: w.quiet.map((f) => ({ ...f, after: f.after.seq })) });
const DUE = new Set(["launch", "contact"]);
/** Holds a view of some reader to the oracle: the nodes they may read then and now, with the state and the words of each. */
const viewHolds = (view: { readonly own: ReadonlyMap<string, { readonly s: string; readonly data: unknown }>; readonly node: (id: string) => { readonly seen: number } | null }, then: Stand, now: Stand, where: string) => {
  const gone = readAs(then), a = seenBy(then, "ada"), b = seenBy(now, "ada"), want = [...a].filter((id) => b.has(id) && !gone.has(id)).sort();
  assert.deepEqual([...view.own.keys()].sort(), want, `${where}: ada reads other nodes`);
  for (const id of want) {
    const t = thingOf(then, id), v = view.own.get(id)!;
    assert.ok(v.s === t.s && alike(v.data ?? {}, t.data), `${where}: ${id} reads as ${v.s} ${JSON.stringify(v.data)} and is ${t.s} ${JSON.stringify(t.data)}`);
    assert.equal(view.node(id)?.seen, t.events, `${where}: ${id} is said to have had other events`);
  }
};
const check = Effect.fnUntraced(function* (h: History, c: Chance, pasts = 2) {
  const now = yield* Clock.currentTimeMillis, lines = yield* (yield* Timeline).lines, raw = rawOf(h), log = [...h.w.log], all = readingOfAll(h, raw);
  assert.equal(chainWrong(raw), null);
  assert.equal(linesWrong(raw, h.checked, all, "acme", (id) => h.saw.get(id)), null);
  h.checked = raw.length;
  for (const l of raw) assert.ok(!h.forged.has(`${l.envelope.id} ${l.envelope.signature}`), `line ${l.seq} was signed by another`);
  assert.equal(runsWrong(standAfter(raw, timeAfter(now, raw), all), log, "acme"), null);
  // The reads below are of the lines this process had first, because work under way may land more in between.
  const mine = raw.slice(0, lines.length), clock = timeAfter(now, mine), on = new Date(clock).toISOString() as Instant, st = standAfter(mine, clock, all), live = yield* modelAt(lines, on);
  assert.deepEqual(told(live), told(yield* replayed(lines, on)), "the live read is not a replay from the first line");
  assert.deepEqual([...live.own.keys()].sort(), [...st.things.keys()].sort(), "other nodes are there");
  assert.deepEqual(live.broken, [], "a line could not be replayed");
  for (const [id, t] of st.things) {
    const is = live.own.get(id as NodeId)!;
    assert.ok(is.s === t.s && alike(is.data ?? {}, t.data), `${id} is ${is.s} ${JSON.stringify(is.data)} and must be ${t.s} ${JSON.stringify(t.data)}`);
    assert.deepEqual([(is.waiting ?? []).map((w) => Date.parse(w.due)), is.causes.length > 0], [t.due === null ? [] : [t.due], t.complaint], `${id} waits for another date or shows another harm`);
    assert.equal(live.wordless.has(id as NodeId), t.wordless, `${id}: whether its words are gone`);
  }
  assert.deepEqual([...live.fired, ...live.quiet].map((f) => `${f.node} ${f.after.seq} ${rangName({ ...f, due: Date.parse(f.due), after: { seq: f.after.seq, index: f.index, table: "" } })}`).sort(), st.rang.map((r) => `${r.node} ${r.after.seq} ${rangName(r)}`).sort(), "other deadlines passed");
  assert.deepEqual(yield* checkSaved(), [], "the whole check found nodes the saved state has otherwise");
  const views: string[] = [JSON.stringify(told(live))];
  // Reads as of a past line: the last line recorded by a time, so no other line shares it.
  const ends = mine.filter((l, i) => mine[i + 1]?.recordedAt !== l.recordedAt);
  for (const l of pasts > ends.length ? ends : Array.from({ length: pasts }, () => c.pick(ends))) {
    const view = yield* read(ada, { known: l.recordedAt }), raws = rawOf(h), more = raws[view.seq];
    // While it is still that time, the work under way may land more lines at it, before the read or after it.
    assert.ok(view.seq >= l.seq && raws[view.seq - 1]!.recordedAt === l.recordedAt && (more === undefined || more.recordedAt > l.recordedAt || (l === mine.at(-1) && Date.parse(l.recordedAt) >= now)), `as of line ${l.seq} it reads up to line ${view.seq}`);
    viewHolds(view, standAfter(raws.slice(0, view.seq), Date.parse(l.recordedAt), readingOfAll(h, raws)), standAfter(raws, timeAfter(now, raws), readingOfAll(h, raws)), `as of line ${view.seq}`);
    views.push(JSON.stringify([...view.own, view.waiting]));
  }
  const upTo = rawOf(h).length, view = yield* read(ada), late = rawOf(h);
  if (view.seq === upTo && late.length === upTo) {
    const then = standAfter(late, timeAfter(now, late), readingOfAll(h, late));
    viewHolds(view, then, then, "now");
    const waits = late.filter((l) => l.outcome._tag === "held" && l.envelope.events.every((e) => /^(plan|goal|launch|client|partner|relation)\//.test(e.node)) && openDraft(late, l.seq)).map((l) => l.seq), shown = view.waiting.filter((w) => waits.includes(w.seq) || late[w.seq - 1]!.envelope.events.every((e) => /^(plan|goal|launch|client|partner|relation)\//.test(e.node)));
    assert.deepEqual(shown.map((w) => w.seq), waits, "other drafts wait");
  }
  views.push(JSON.stringify([...view.own, view.waiting]));
  const graph = yield* look(), after = rawOf(h);
  if (after.length === late.length) {
    const then = standAfter(after, timeAfter(now, after), readingOfAll(h, after));
    for (const [gate, s] of gatesIn(then)) assert.equal(graph.s(gate), s, `${gate} is ${graph.s(gate)} and must be ${s}`);
    for (const [other, kept] of readAs(then)) assert.ok(!graph.states.has(other as NodeId) && graph.states.has(kept as NodeId), `${other} still reads beside ${kept}`);
  }
  views.push(JSON.stringify([...graph.states.values()]));
  // Nobody's words are ever in the open in a file, and an erased person's are in no read either.
  const erased = erasedBy(raw), files = [h.b.dir, h.b.keys].flatMap((d) => readdirSync(d).map((n) => { try { return readFileSync(join(d, n), "utf8"); } catch { return ""; } })), inFiles = files.join("\n") + h.saves.join("\n"), inViews = views.join("\n");
  for (const [word, whose] of h.words) {
    assert.ok(!inFiles.includes(word), `${word}, said of ${whose}, is in the open in a file`);
    if (erased.has(whose)) assert.ok(!inViews.includes(word), `${word}, said of ${whose}, who was erased, is in a read`);
  }
});

// ---------------------------------------------------------------- the steps

/** Every step but the start of a process, which ends the one before it. */
const take = Effect.fnUntraced(function* (h: History, { what, r }: Step, id: string) {
  const c = chance(r), b = h.b;
  yield* TestClock.adjust("250 millis");
  switch (what) {
    case "act": { const { a, e } = yield* draw(h, yield* standNow(h), c, id); yield* send(h, a, e, "new"); break; }
    case "both": {
      const st = yield* standNow(h), one = yield* draw(h, st, c, `${id}a`), two = yield* draw(h, st, c, `${id}b`), same = c.in(40) ? signed(h, st, c, { ...one.a, by: "ben" }, `${id}c`) : null;
      // One writer may be another process over the same files, which lands its line and does no work.
      yield* Effect.all([send(h, one.a, one.e, "new"), c.in(50) ? process(b, send(h, two.a, two.e, "new", "admit")) : send(h, two.a, two.e, "new"), ...(same ? [send(h, same.a, same.e, "new")] : [])], { concurrency: "unbounded" });
      yield* settle(); break;
    }
    case "again": {
      const had = h.sent.length ? c.pick(h.sent) : null, st = yield* standNow(h);
      if (!had) break;
      if (c.in(60)) { const landed = st.lines.some((l) => l.envelope.id === had.e.id); if (landed) yield* send(h, { by: had.e.actor, on: "", event: "" }, had.e, "again"); break; }
      const { a, e } = yield* draw(h, st, c, id);
      if (c.in(50) && st.lines.some((l) => l.envelope.id === had.e.id)) { yield* send(h, a, signed(h, st, c, a, had.e.id).e, "reused"); break; }
      const by = a.by === "scout" ? "ada" : "scout", forged = envelope({ ...a, by: a.by, signedBy: by, id: e.id }, (n) => thingOf(st, n).events, "acme", alsoOf(a).map((x) => ({ set: x.set ?? {}, removed: x.removed ?? [] })));
      h.forged.add(`${forged.id} ${forged.signature}`); yield* send(h, a, forged, "forged"); break;
    }
    case "world": {
      for (const step of ["post", "email", "charge", "receipt"]) if (c.in(45)) h.w.how[step] = c.pick<How>(["ok", "ok", "no", "no", "lost", "gone", "hangs", "vanishes", "late", "down", "breaks"]);
      if (c.in(30)) b.world.behave["tell"] = c.pick(["ok", "lost"]);
      if (c.in(30)) { if (c.in(50)) h.down.add("other"); else h.down.delete("other"); }
      if (c.in(15)) b.world.revoked.add("runner"); else b.world.revoked.delete("runner");
      break;
    }
    case "pass": yield* TestClock.adjust(c.pick(["1 second", "31 seconds", "31 seconds", "5 minutes", "1 hour", "1 day", "8 days", "10 days", "12 days", "30 days", "31 days"])); yield* settle(); break;
    case "wait": yield* idle(h, 2 + c.below(10)); break;
    case "erase": { const by = c.pick(["ada", "ada", "ben"]), whom = c.pick(people), a: Want = { by, on: `erasure/${whom}`, event: "erase" }, { e } = signed(h, yield* standNow(h), chance(2), a, id); yield* send(h, a, e, "new"); break; }
    case "saved": try { h.saves.push(readFileSync(savedPath(b), "utf8")); } catch { /* none was written yet */ } break;
    case "start": break;
  }
});
/** What a host that starts finds of its saved state: as it was left, gone, cut short, or an old one. */
const damage = (h: History, c: Chance): void => {
  const how = c.below(5);
  if (how === 0) rmSync(savedPath(h.b), { force: true });
  if (how === 1 && h.saves.length) writeFileSync(savedPath(h.b), c.pick(h.saves));
  if (how === 2) { try { const text = readFileSync(savedPath(h.b), "utf8"); writeFileSync(savedPath(h.b), c.in(50) ? text.slice(0, c.below(text.length)) : text.replace(/"(draft|agreed|known)"/, '"withdrawn"')); } catch { /* none was written yet */ } }
};

/** The world is well again and time passes. Every run comes to rest, or waits for a person who must be asked. */
const rest = Effect.fnUntraced(function* (h: History) {
  for (const step of Object.keys(h.w.how)) h.w.how[step] = "ok";
  h.b.world.behave["tell"] = "ok"; h.b.world.revoked.clear(); h.down.clear();
  let stuck: readonly string[] = [];
  for (let i = 0; i < 40; i++) {
    yield* settle(); yield* idle(h);
    stuck = stuckIn(yield* standNow(h), "acme");
    if (!stuck.length) return;
    yield* TestClock.adjust(i < 3 ? "31 seconds" : "1 hour");
  }
  assert.deepEqual(stuck, [], "runs are stuck though the world is well");
});

const history = Effect.fnUntraced(function* (h: History, steps: readonly Step[]) {
  const named = <A, E, R>(where: string, body: Effect.Effect<A, E, R>) => body.pipe(Effect.catchDefect((d) => Effect.die(new Error(`${where}: ${d instanceof Error ? d.message : String(d)}`, { cause: d }))), Effect.tapError((e) => Effect.die(new Error(`${where}: ${(e as { _tag?: string })._tag ?? ""} ${String(e)}`, { cause: e }))));
  yield* at(0);
  if (steps.length % 5 !== 0) yield* process(h.other, act(envelope({ by: "ben", on: "partner/acme", event: "know", set: { business: "acme" }, id: "know" }, () => 0, "other")));
  const starts = [...steps.entries()].filter(([, s]) => s.what === "start").map(([i]) => i), parts = [0, ...starts].map((from, i) => [from, starts[i] ?? steps.length] as const);
  for (const [from, to] of parts) {
    if (from > 0) damage(h, chance(steps[from]!.r));
    yield* process(h.b, Effect.gen(function* () {
      yield* settle();
      for (let i = from; i < to; i++) {
        const s = steps[i]!;
        if (h.say) console.log(`  ${i} ${s.what}`);
        yield* named(`step ${i} (${s.what})`, Effect.andThen(take(h, s, `s${i}`), check(h, chance(s.r + 1))));
      }
    }));
  }
  const c = chance(steps.length);
  yield* process(h.b, named("at the end", Effect.gen(function* () {
    yield* rest(h); yield* check(h, c);
    // A person now answers every run that waits for one, and tries again what failed. The world is well, so all of it is done.
    for (let round = 0; round < 6; round++) {
      const st = yield* standNow(h), open = [...st.things].filter(([id, t]) => id.startsWith("run/") && ["held", "failed"].includes(t.s) && t.data["final"] !== true && t.data["key"] !== null && !thingOf(st, (t.data["key"] as { node: string }).node).wordless);
      if (!open.length) break;
      assert.ok(round < 5, `${open.map(([id, t]) => `${id.slice(0, 12)} is ${t.s}: ${String(t.data["why"])}`).join(", ")}, though a person answered it five times and the world is well`);
      for (const [on, t] of open) { const a: Want = { by: "ada", on, event: t.s === "held" ? "approve" : "retry" }; yield* send(h, a, envelope({ ...a, id: `end${round}-${on.slice(4, 14)}` }, (n) => thingOf(st, n).events, "acme"), "new"); }
      yield* rest(h);
    }
    yield* check(h, c, 10);
    const st = yield* standNow(h), theirs = rawOf(h, h.other);
    assert.equal(chainWrong(theirs), null);
    assert.equal(messagesWrong(st, theirs, readingOfAll(h, theirs, h.other), "acme"), null);
  })));
  if (!rawOf(h).length) return 0;
  // The read as of a past line, and the read of a folder that holds only the lines up to it.
  const raw = rawOf(h), k = 1 + c.below(raw.length), end = raw.findLast((l) => l.recordedAt === raw[k - 1]!.recordedAt)!, dir = join(h.b.dir, "only"), only = { ...h.b, dir };
  mkdirSync(dir);
  for (const l of raw.slice(0, end.seq)) writeFileSync(join(dir, `${String(l.seq).padStart(12, "0")}.json`), `${JSON.stringify(l)}\n`);
  const then = end.recordedAt as Instant, of = Effect.fnUntraced(function* (n: number) { return told(yield* modelAt((yield* (yield* Timeline).read(0)).slice(0, n), then)); });
  assert.deepEqual(yield* process(only, of(end.seq)), yield* process(h.b, of(end.seq)), `the read as of line ${end.seq} is not the read of only the lines up to it`);
  return raw.length;
});

/** Runs these steps from nothing. Gives how many lines there were, or fails with the first thing that was wrong. */
const run = (steps: readonly Step[], say = false): Promise<number> => {
  const dirs = [0, 1, 2, 3].map(() => mkdtempSync(join(tmpdir(), "kernel-random-"))), shared = outside(), down = new Set<string>(), stop = new AbortController();
  const w: Outworld = { say, how: {}, log: [], wires: new Map(), lines: () => Math.max(0, ...readdirSync(dirs[0]!).filter((n) => /^\d{12}\.(json|segment)$/.test(n)).map((n) => Number(n.slice(0, 12)))) };
  const other: Business = { dir: dirs[1]!, keys: dirs[3]!, source: "other", registry, world: outside(), peers: () => [b] };
  const b: Business = { dir: dirs[0]!, keys: dirs[2]!, source: "acme", registry, world: shared, bodies: bodiesOf(w, shared), peers: () => (down.has("other") ? [] : [other]), block: 4 + (steps.length % 9), every: 1 + (steps.length % 5) };
  // Each folder is there before the first line is written, so that it can be listed.
  const h: History = { b, other, w, down, sent: [], forged: new Set(), saw: new Map(), old: [], words: new Map(), saves: [], texts: new Map(), opened: new Map(), checked: 0, say };
  const timer = setTimeout(() => stop.abort(), ONE_MS);
  return Effect.runPromise(history(h, steps).pipe(Effect.provide(TestClock.layer()), Effect.scoped) as Effect.Effect<number, unknown>, { signal: stop.signal })
    .catch((e: unknown) => { throw stop.signal.aborted ? new Error(`it never ended: no answer in ${ONE_MS / 1000} seconds`) : e; })
    .finally(() => { clearTimeout(timer); for (const d of dirs) rmSync(d, { recursive: true, force: true, maxRetries: 5 }); });
};

/** The shortest history that still fails that leaving steps out can find in the time there is. */
const shrink = async (steps: readonly Step[], first: unknown): Promise<{ readonly steps: readonly Step[]; readonly why: unknown }> => {
  const until = Date.now() + SHRINK_MS;
  let short = steps, why = first;
  for (let size = Math.ceil(steps.length / 2); size >= 1 && Date.now() < until; size = size === 1 && short.length < steps.length ? 0 : Math.floor(size / 2)) {
    for (let i = 0; i < short.length && Date.now() < until;) {
      const less = [...short.slice(0, i), ...short.slice(i + size)];
      const fails = less.length ? await run(less).then(() => null, (e: unknown) => ({ e })) : null;
      if (fails) [short, why] = [less, fails.e]; else i += size;
    }
  }
  return { steps: short, why };
};

const { values: args } = parseArgs({ options: { from: { type: "string" }, seeds: { type: "string" }, minutes: { type: "string" }, say: { type: "boolean" }, these: { type: "string" }, steps: { type: "string" } }, strict: false });
const number = (x: unknown, otherwise: number): number => (typeof x === "string" ? Number(x) : otherwise);
const from = number(args["from"], FROM), seeds = args["minutes"] === undefined ? number(args["seeds"], SEEDS) : Infinity, until = Date.now() + number(args["minutes"], Infinity) * 60_000;
let histories = 0, landed = 0;
/** One history, made short when it fails. */
const one = async (seed: number): Promise<void> => {
  const steps = stepsOf(seed, number(args["steps"], STEPS) + (seed % 7));
  try { landed += await run(steps, args["say"] === true); histories++; } catch (e) {
    const { steps: short, why } = await shrink(steps, e);
    throw new Error(`history ${seed} fails: ${(e as Error).message}\n${short.length} of its ${steps.length} steps still fail: ${(why as Error).message}\nrun it again with --from ${seed} --seeds 1 --say, or these steps alone: ${JSON.stringify(short)}`, { cause: why });
  }
};
if (typeof args["these"] === "string") {
  const these = JSON.parse(args["these"]) as readonly Step[];
  test("these steps", async () => { await run(these, args["say"] === true); });
} else if (seeds === Infinity) {
  test(`histories from seed ${from}, as many as fit`, async () => { let seed = from; try { for (; Date.now() < until; seed++) await one(seed); } finally { console.log(`${histories} histories and ${landed} lines, seeds ${from} to ${seed}`); } });
} else for (let seed = from; seed < from + seeds; seed++) test(`a made-up history holds to the oracle at every step: seed ${seed}`, () => one(seed));
