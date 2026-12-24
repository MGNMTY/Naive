// A whole host for the made-up product: real keys, a timeline in a real store, the real door, effect's workflow engine
// and an outside world that counts what was done to it. Everything a scenario does goes in through `act`.

import { createPrivateKey, createPublicKey, generateKeyPairSync, sign, verify, type KeyObject } from "node:crypto";
import { Clock, Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { layerMemory, type WorkflowEngine } from "effect/workflow/WorkflowEngine";
import { Authority, Host, KeyInactive, openChanges, savedIn, Unsigned } from "../door/index.ts";
import { act, layer, Lost, NotDone, perform, Runner, settle, ticketsLayer } from "../durable/durable.ts";
import { effective } from "../graph/index.ts";
import { parseNodeId, type Instant, type NodeId } from "../machine/machine.ts";
import { edgeRules } from "../machine/propagate.ts";
import type { Signs } from "../ports/timeline-proofs.ts";
import { signedBytes, snapshotOf, Timeline, type Envelope, type Line } from "../ports/timeline.ts";
import { partDigest, payloadDigest, worldAt, type Change, type Part } from "../reads/index.ts";
import { KindRegistry, type Registry } from "../registry/kind-registry.ts";
import { idOf, RUN, type RunKey } from "../runs/run-key.ts";
import { BLOCK, type Store } from "./store.ts";
import { inFiles } from "./store-files.ts";
import { Announce, Pay, type Fields } from "./studio.ts";

/** ada and ben are people, scout is an agent, sync is an outside system and runner reports on effects. */
const people = new Set(["ada", "ben"]), systems = new Set(["sync", "runner"]);
const NAMES = ["ada", "ben", "scout", "sync", "runner", "host"], made = new Map<string, ReturnType<typeof generateKeyPairSync>>();
/** The keys a host that has died before is given back, as text. A business signed by others is not its own. */
export const keysAsText = (): Readonly<Record<string, string>> => Object.fromEntries(NAMES.map((n) => [n, String((keys.get(n) as { privateKey: KeyObject }).privateKey.export({ type: "pkcs8", format: "pem" }))]));
export const giveKeys = (all: Readonly<Record<string, string>>): void => { for (const [n, pem] of Object.entries(all)) made.set(n, { privateKey: createPrivateKey(pem), publicKey: createPublicKey(pem) } as never); };
/** Made when first asked for, because Cloudflare's engine lets nothing make a key before a request comes. */
const keys = { get: (n: string) => { if (!made.has(n) && NAMES.includes(n)) made.set(n, generateKeyPairSync("ed25519")); return made.get(n); } };
const classOf = (who: string): Envelope["entryclass"] => (people.has(who) ? "act" : systems.has(who) ? "observation" : "draft");

/** The outside world: what was done to it, and how it answers. */
export interface Outside {
  posts: number; spent: number; readonly calls: string[]; /** The key each call carried, which is how the world would tell a repeat. */ readonly keys: string[];
  /** The steps it was asked about. */
  readonly asks: string[];
  /** `lost`: it happens and the answer never comes. `hangs`: it happens and the call never returns. `vanishes`: it never happens and the call never returns. `no`: it is declined. */
  readonly behave: Record<string, "ok" | "no" | "lost" | "hangs" | "vanishes">;
  /** The people whose data was erased: a part naming one can no longer be opened. */
  readonly erased: Set<string>;
  readonly revoked: Set<string>;
}
export const outside = (): Outside => ({ posts: 0, spent: 0, calls: [], keys: [], asks: [], behave: {}, erased: new Set(), revoked: new Set() });

const call = Effect.fnUntraced(function* (w: Outside, key: RunKey, name: string, does: () => void) {
  w.calls.push(name); w.keys.push(`${name} ${idOf(key)}`);
  const how = w.behave[name] ?? "ok";
  if (how === "no") return yield* new NotDone({ why: `${name} was declined` });
  if (how === "vanishes") return yield* Effect.never;
  does();
  if (how === "hangs") return yield* Effect.never;
  if (how === "lost") return yield* new Lost({ why: "the line dropped" });
});
const asked = (w: Outside, name: string, truth: () => boolean) => Effect.sync(() => { w.asks.push(name); return truth(); });
const programs = (w: Outside) => Layer.mergeAll(layer,
  perform(Announce, Effect.fnUntraced(function* (key, step) {
    yield* step({ name: "post", run: call(w, key, "post", () => { w.posts++; }), happened: asked(w, "post", () => w.posts > 0), undo: Effect.sync(() => { w.calls.push("undo post"); w.posts--; }) });
    yield* step({ name: "email", run: call(w, key, "email", () => {}), happened: asked(w, "email", () => true), undo: "stays" });
  })),
  perform(Pay, Effect.fnUntraced(function* (key, step) {
    yield* step({ name: "charge", run: call(w, key, "charge", () => { w.spent++; }), happened: asked(w, "charge", () => w.spent > 0), undo: "stays" });
    yield* step({ name: "receipt", run: call(w, key, "receipt", () => {}), happened: asked(w, "receipt", () => true), undo: "stays" });
  })),
);

export interface Ask { readonly by: string; readonly on: string; readonly event: string; readonly set?: Fields; readonly seen?: number; readonly accepts?: number; readonly declines?: number; readonly override?: { readonly guard: string; readonly reason: string }; readonly id?: string; readonly signedBy?: string; readonly also?: readonly Pick<Ask, "on" | "event" | "set">[] }
let n = 0;
/** What a signer sends. `seen` is each node as they read it: the timeline as it stands unless the scenario says otherwise. */
export const envelope = (a: Ask, seenOf: (node: string) => number, source: string, changes?: readonly Change[], time = "2026-01-01T00:00:00.000Z"): Envelope => {
  const all = a.declines === undefined ? [a, ...(a.also ?? [])] : [], id = a.id ?? `e${++n}`;
  const parts: Part[] = all.map((x, i) => ({ salt: `${id}/${i}`, text: JSON.stringify(changes?.[i] ?? { set: x.set ?? {}, removed: [] }) })), digests = parts.map(partDigest);
  const e: Envelope = {
    id, source, time, actor: a.by, entryclass: classOf(a.by),
    events: all.map((x) => ({ node: x.on, kind: x.on.split("/")[0]!, event: x.event, seen: a.seen ?? seenOf(x.on), override: a.override ?? null })),
    accepts: a.accepts ?? null, declines: a.declines ?? null, payloadDigest: payloadDigest(digests), payload: JSON.stringify({ digests, parts }), traceparent: null, signature: "",
  };
  return { ...e, signature: sign(null, Buffer.from(signedBytes(e)), (keys.get(a.signedBy ?? a.by) as { privateKey: KeyObject }).privateKey).toString("base64") };
};

export interface Business { readonly dir: string; readonly source: string; readonly registry: Registry; readonly world: Outside; /** How many lines a segment holds, and how many land between two saved states. */ readonly block?: number; readonly every?: number;
  /** Where it is kept. A folder, unless the scenario says otherwise. */ readonly store?: Store;
  /** The host's alarm, for one that sleeps. */ readonly alarm?: (typeof Runner.Service)["alarm"] }
/** The key the host signs receipts, segments and its saved state with. */
export const signsFor = (b: Pick<Business, "source">): Signs => ({ source: b.source, key: keys.get("host")!.privateKey });
export const storeOf = (b: Pick<Business, "store">): Store => b.store ?? inFiles;
/** What stays when a process dies: what its store holds. */
export const store = (b: Business) => Layer.unwrap(Effect.map(storeOf(b).open(b.dir, signsFor(b), b.block ?? BLOCK, Effect.sync(() => JSON.stringify([...b.world.erased]))), ({ timeline, saved }) => Layer.mergeAll(
  timeline,
  Layer.succeed(KindRegistry, b.registry),
  Layer.succeed(Authority, { proves: (e) => {
    const key = keys.get(e.actor);
    if (!key || classOf(e.actor) !== e.entryclass || !verify(null, Buffer.from(signedBytes(e)), key.publicKey, Buffer.from(e.signature, "base64"))) return Effect.fail(new Unsigned({ actor: e.actor, why: "not its signature" }));
    return b.world.revoked.has(e.actor) ? Effect.fail(new KeyInactive({ actor: e.actor, key: e.actor })) : Effect.void;
  } }),
  Layer.succeed(Host, { source: b.source, key: keys.get("host")!.privateKey, limits: { perSigner: { lines: 1_000_000, windowSeconds: 60 }, envelopeBytes: 9000 },
    open: (p) => Effect.sync(() => { const { digests, parts } = JSON.parse(p) as { digests: string[]; parts: Part[] }; return { digests, parts: parts.map((x) => ([...b.world.erased].some((who) => x.text.includes(who)) ? null : x)) }; }),
    ship: () => Effect.void, saved: savedIn(saved, signsFor(b), b.every) }),
  Layer.succeed(Runner, {
    sign: (r) => Effect.sync(() => envelope({ by: "runner", on: r.events[0]!.node, event: r.events[0]!.event, id: r.id }, () => 0, r.source, r.changes, r.time)),
    alarm: b.alarm ?? (() => Effect.void),
  }),
)));
/** A whole host over the business, whose programs reach the world as `reach` has them, on this engine. One in memory forgets what a run had done when its process dies. */
export const hostOf = (b: Business, reach: ReturnType<typeof programs> = programs(b.world), engine: Layer.Layer<WorkflowEngine> = layerMemory) => Layer.provideMerge(reach, Layer.provideMerge(Layer.mergeAll(engine, ticketsLayer), store(b)));
/** One process over the business: its engine and its programs. Run a second over the same files and the first has crashed. */
export const process = <A, E, R>(b: Business, body: Effect.Effect<A, E, R>) =>
  body.pipe(Effect.provide(hostOf(b) as unknown as Layer.Layer<never>)) as Effect.Effect<A, unknown>;

// ---------------------------------------------------------------- what a scenario calls

export const at = (day: number) => TestClock.setTime(Date.parse("2026-01-01T00:00:00.000Z") + day * 86_400_000);
const now = Effect.map(Clock.currentTimeMillis, (t) => new Date(t).toISOString() as Instant);
export const lines = Effect.gen(function* () { return yield* (yield* Timeline).read(0); });

/** Sends one act through the door and starts what it owes. A refusal comes back as its rule and its reason. */
export const say = Effect.fnUntraced(function* (a: Ask) {
  const snap = snapshotOf(yield* (yield* Timeline).lines), source = (yield* Host).source;
  return yield* act(envelope(a, snap.nodeSeq, source)).pipe(
    Effect.map((x) => ({ is: x.outcome._tag as string, seq: x.seq, why: x.outcome._tag === "refused" ? x.outcome.rule : "" })),
    Effect.catch((e) => Effect.succeed({ is: (e as { _tag: string })._tag, seq: 0, why: "rule" in (e as object) ? `${(e as unknown as { rule: string }).rule}: ${(e as unknown as Error).message}` : "" })),
  );
});
/** Every node after these lines, folded from the first and from nothing kept: what every faster read is held to. */
export const replayed = Effect.fnUntraced(function* (upTo: readonly Line[], on: Instant) {
  const changes = new Map<Line, readonly (Change | null)[]>();
  for (const l of upTo) if (l.outcome._tag === "moved") changes.set(l, (yield* openChanges(l.envelope)).changes);
  return worldAt(upTo, (l) => changes.get(l) ?? [], yield* KindRegistry, on);
});
/** Every node as the timeline says it stands on a day, read from the files each time. */
export const look = Effect.fnUntraced(function* (upTo?: Instant) {
  const on = upTo ?? (yield* now), registry = yield* KindRegistry;
  const world = yield* replayed((yield* lines).filter((l) => l.recordedAt <= on), on);
  const own = [...world.own].map(([id, state]) => ({ id, own: state, stage: registry.kinds.get(parseNodeId(id)!.kind)!.stageOf(state.s), level: null, version: null }));
  const { graph, states } = effective({ own, kinds: registry.kinds, rules: edgeRules(registry.vocabulary.words), on });
  return { own: world.own, graph, states, s: (id: string) => states.get(id as NodeId)?.own.s ?? "absent", data: (id: string) => (states.get(id as NodeId)?.own.data ?? {}) as Fields,
    runs: [...states.values()].filter((x) => x.id.startsWith(`${RUN}/`)) };
});
const turn = Effect.promise(() => new Promise((r) => setTimeout(r, 1)));
/** Lets the work already started run. */
export const quiet = Effect.gen(function* () { for (let t = 0; t < 40; t++) { for (let i = 0; i < 40; i++) yield* Effect.yieldNow; yield* turn; } });
/** Lets work run until its runs are where the scenario expects, or for as long as three seconds. */
export const runsAre = Effect.fnUntraced(function* (want: readonly string[]) {
  let got: readonly string[] = [];
  for (let t = 0; t < 50; t++) { got = (yield* look()).runs.map((r) => r.own.s).sort(); if (JSON.stringify(got) === JSON.stringify([...want].sort())) break; yield* quiet; }
  return got;
});
export { settle };
