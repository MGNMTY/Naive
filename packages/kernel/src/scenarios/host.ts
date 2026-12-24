// A whole host for the made-up product: real keys, a timeline in real files, the real door, effect's workflow engine
// and an outside world that counts what was done to it. Everything a scenario does goes in through `act`.

import { createPublicKey, generateKeyPairSync, sign, verify, type KeyObject } from "node:crypto";
import { join } from "node:path";
import { Clock, type Context, Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { Authority, Host, KeyInactive, NotNow, modelThen, Peers, savedFile, savedIn, Unsigned, type HostShape, type PeersShape, type SavedStore, type TooEarly } from "../door/index.ts";
import { act, layer, Lost, NotDone, perform, processLayer, ready, Runner, settle } from "../durable/durable.ts";
import { effective } from "../graph/index.ts";
import { parseNodeId, type Instant, type NodeId } from "../machine/machine.ts";
import { edgeRules } from "../machine/propagate.ts";
import { NodeFs, nodeFs } from "../ports/fs.ts";
import { filesKeyring, type Keyring } from "../ports/keyring.ts";
import { filesTimeline } from "../ports/timeline-files.ts";
import type { Signs } from "../ports/timeline-proofs.ts";
import { signedBytes, snapshotOf, Timeline, type Envelope, type Line } from "../ports/timeline.ts";
import { partDigest, payloadDigest, type Change, type Part } from "../reads/index.ts";
import { projected, Projector, type Projection } from "../projections/projection.ts";
import { filesProjector } from "../projections/projector-files.ts";
import { KindRegistry, type Registry } from "../registry/kind-registry.ts";
import { idOf, RUN, type RunKey } from "../runs/run-key.ts";
import { Announce, Bank, Mail, Pay, Site, type Fields } from "./studio.ts";

/** ada and ben are people, scout is an agent, sync is an outside system and runner reports on effects. */
const people = new Set(["ada", "ben"]), systems = new Set(["sync", "runner"]);
const keys = new Map(["ada", "ben", "scout", "sync", "runner", "host"].map((n) => [n, generateKeyPairSync("ed25519")]));
const classOf = (who: string): Envelope["entryclass"] => (people.has(who) ? "act" : systems.has(who) ? "observation" : "draft");

/** The outside world: what was done to it, and how it answers. */
export interface Outside {
  posts: number; spent: number; readonly calls: string[]; /** The key each call carried, which is how the world would tell a repeat. */ readonly keys: string[];
  /** The steps it was asked about. */
  readonly asks: string[];
  /** `lost`: it happens and the answer never comes. `hangs`: it happens and the call never returns. `vanishes`: it never happens and the call never returns. `no`: it is declined. */
  readonly behave: Record<string, "ok" | "no" | "lost" | "hangs" | "vanishes">;
  readonly revoked: Set<string>;
}
export const outside = (): Outside => ({ posts: 0, spent: 0, calls: [], keys: [], asks: [], behave: {}, revoked: new Set() });

const call = <I>(of: Context.Key<I, Outside>, key: RunKey, name: string, does: (w: Outside) => void = () => {}) => Effect.flatMap(of, Effect.fnUntraced(function* (w) {
  w.calls.push(name); w.keys.push(`${name} ${idOf(key)}`);
  const how = w.behave[name] ?? "ok";
  if (how === "no") return yield* new NotDone({ why: `${name} was declined` });
  if (how === "vanishes") return yield* Effect.never;
  does(w);
  if (how === "hangs") return yield* Effect.never;
  if (how === "lost") return yield* new Lost({ why: "the line dropped" });
}));
const asked = <I>(of: Context.Key<I, Outside>, name: string, truth: (w: Outside) => boolean = () => true) => Effect.map(of, (w) => { w.asks.push(name); return truth(w); });
const programs = (w: Outside) => Layer.mergeAll(layer,
  perform(Announce, Effect.fnUntraced(function* (key, step) {
    yield* step({ name: "post", run: call(Site, key, "post", (o) => { o.posts++; }), happened: asked(Site, "post", (o) => o.posts > 0), undo: Effect.map(Site, (o) => { o.calls.push("undo post"); o.posts--; }) });
    yield* step({ name: "email", run: call(Mail, key, "email"), happened: asked(Mail, "email"), undo: "stays" });
  })),
  perform(Pay, Effect.fnUntraced(function* (key, step) {
    yield* step({ name: "charge", run: call(Bank, key, "charge", (o) => { o.spent++; }), happened: asked(Bank, "charge", (o) => o.spent > 0), undo: "stays" });
    yield* step({ name: "receipt", run: call(Bank, key, "receipt"), happened: asked(Bank, "receipt"), undo: "stays" });
  })),
).pipe(Layer.provide(Layer.mergeAll(Layer.succeed(Site, w), Layer.succeed(Mail, w), Layer.succeed(Bank, w))));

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

export interface Business {
  /** Where its lines are, and in a folder apart from them the keys its people's words are sealed under. */
  readonly dir: string; readonly keys: string; readonly source: string; readonly registry: Registry; readonly world: Outside;
  /** How many lines a segment holds, and how many land between two saved states. */
  readonly block?: number; readonly every?: number;
  /** The other businesses it knows. Handing one a message is a process of that one's own, over its own files. */
  readonly peers?: () => readonly Business[];
  /** Keeps its lines outside the host. Left out, that is done at once. */
  readonly ship?: HostShape["ship"];
  /** The pages it keeps, in a folder beside its lines. Left out, none. */
  readonly pages?: readonly Projection[];
  /** Stores that answer otherwise than its folders do, and an alarm somebody hears. */
  readonly over?: { readonly keys?: (is: Keyring) => Keyring; readonly saved?: (is: SavedStore) => SavedStore; readonly pages?: (is: typeof Projector.Service) => typeof Projector.Service; readonly alarm?: (at: Instant | null) => void };
}
/** Where its pages are. */
export const pagesPath = (b: Pick<Business, "dir">): string => join(b.dir, "pages");
const projector = (b: Business) => Layer.effect(Projector, Effect.map(Projector, (is) => b.over?.pages?.(is) ?? is)).pipe(Layer.provide(filesProjector(pagesPath(b))), Layer.provide(NodeFs));
/** Where the last fold is kept: beside the lines, and no line. */
export const savedPath = (b: Pick<Business, "dir">): string => join(b.dir, "saved-state");
/** The key the host signs receipts, segments and its saved state with. */
export const signsFor = (b: Pick<Business, "source">): Signs => ({ source: b.source, key: keys.get("host")!.privateKey });
/** `lost` in what an outside does with `tell`: the other business keeps the message, and its answer never comes. */
const peersOf = (b: Business): PeersShape => {
  const known = (source: string) => b.peers?.().find((p) => p.source === source);
  return {
    key: (source) => Effect.succeed(known(source) ? createPublicKey(keys.get("host")!.privateKey) : null),
    deliver: Effect.fnUntraced(function* (to, message) {
      const peer = known(to);
      if (!peer) return yield* new NotNow({ why: `${b.source} does not know ${to}` });
      const answer = yield* process(peer, act(message)).pipe(Effect.mapError((e) => ((e as { _tag: string })._tag === "TooEarly" ? e as TooEarly : new NotNow({ why: String(e) }))));
      if (b.world.behave["tell"] === "lost") return yield* new NotNow({ why: "the line dropped" });
      return answer;
    }),
  };
};
/** What stays when a process dies: the files. */
export const store = (b: Business) => Layer.mergeAll(
  Layer.succeed(Peers, peersOf(b)),
  Layer.provide(filesTimeline(b.dir, { signs: signsFor(b), ...(b.block ? { block: b.block } : {}) }), NodeFs),
  Layer.succeed(KindRegistry, b.registry),
  Layer.succeed(Authority, { proves: (e) => {
    const key = keys.get(e.actor);
    if (!key || classOf(e.actor) !== e.entryclass || !verify(null, Buffer.from(signedBytes(e)), key.publicKey, Buffer.from(e.signature, "base64"))) return Effect.fail(new Unsigned({ actor: e.actor, why: "not its signature" }));
    return b.world.revoked.has(e.actor) ? Effect.fail(new KeyInactive({ actor: e.actor, key: e.actor })) : Effect.void;
  } }),
  Layer.effect(Host, Effect.map(Effect.provide(filesKeyring(b.keys), NodeFs), (ring) => {
    const keys = b.over?.keys?.(ring) ?? ring, signs = signsFor(b), store = savedFile(nodeFs, savedPath(b));
    return { source: b.source, key: signs.key, limits: { perSigner: { lines: 1_000_000, windowSeconds: 60 }, envelopeBytes: 9000 },
      keys, ship: b.ship ?? (() => Effect.void), saved: savedIn({ store: b.over?.saved?.(store) ?? store, signs, keys, every: b.every }) };
  })),
  Layer.succeed(Runner, {
    sign: (r) => Effect.sync(() => envelope({ by: "runner", on: r.events[0]!.node, event: r.events[0]!.event, id: r.id }, () => 0, r.source, r.changes, r.time)),
    alarm: (when) => Effect.sync(() => b.over?.alarm?.(when)),
  }),
);
/** One process over the business: its engine and its programs. Run a second over the same files and the first has crashed. */
export const process = <A, E, R>(b: Business, body: Effect.Effect<A, E, R>) =>
  Effect.andThen(ready, body).pipe(Effect.provide(Layer.provideMerge(programs(b.world), Layer.provideMerge(Layer.mergeAll(layerMemory, processLayer, b.pages ? Layer.provide(projected(b.pages), projector(b)) : Layer.empty), store(b))) as unknown as Layer.Layer<never>)) as Effect.Effect<A, unknown>;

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
export const replayed = modelThen;
/** Every node as the timeline says it stands now, read from the files each time. */
export const look = Effect.fnUntraced(function* () {
  const on = yield* now, registry = yield* KindRegistry, world = yield* replayed(yield* lines, on);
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
