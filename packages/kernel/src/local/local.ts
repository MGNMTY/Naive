// A whole executable model in this process, for an application's own tests and its first run. It is the kernel's real
// door, timeline and durable work. What it leaves out is what a host is for: nobody but its caller keeps its signing keys, and no line is kept anywhere but the timeline it is given.

import { createPublicKey, generateKeyPairSync, randomUUID, sign as signature, verify, type KeyObject } from "node:crypto";
import { Clock, type Context, Effect, Layer, Queue, type Scope } from "effect";
import * as WorkflowEngine from "effect/workflow/WorkflowEngine";
import { payloadText, type Signer } from "../client/index.ts";
import { Authority, Gone, Host, keepChecked, NotNow, Peers, savedIn, Unsigned, type Answer, type HostShape, type PeersShape, type TooEarly } from "../door/index.ts";
import { act, again, layer as kernelPrograms, processLayer, ready, Runner, settle, type Report } from "../durable/durable.ts";
import type { Instant } from "../machine/machine.ts";
import { memoryKeyring, type Keyring } from "../ports/keyring.ts";
import { memoryTimeline } from "../ports/timeline-memory.ts";
import { signedBytes, type Envelope } from "../ports/timeline.ts";
import { projected, type Projection, type Projector } from "../projections/projection.ts";
import { partDigest, payloadDigest, type Part } from "../reads/index.ts";
import { KindRegistry, type Product } from "../registry/kind-registry.ts";

/** Somebody the model knows, by the public half of their key. One actor may have several, so an application with a runner of its own signs beside the kernel's. */
export interface Known extends Pick<Signer, "actor" | "as"> { readonly publicKey: KeyObject }

/** Where its lines are, and the keys its people's words are sealed under. Lines that outlive the process need keys that do, in another place. */
interface Kept { readonly timeline: ReturnType<typeof memoryTimeline>; readonly keys: Effect.Effect<Keyring> }
export type LocalModel<P> = {
  readonly source: string;
  readonly products: readonly Product[];
  readonly signers: readonly Known[];
  /** The bodies `perform` gives the products' programs. */
  readonly programs?: Layer.Layer<never, never, P>;
  readonly limits?: HostShape["limits"];
  /** The models it exchanges messages with. Left out, none. */
  readonly peers?: LocalPeers;
  /** The pages it keeps in step, and where. An erasure is done only when they are written again, also one it finishes after a start, so no other layer keeps them. */
  readonly pages?: { readonly show: readonly Projection[]; readonly in: Layer.Layer<typeof Projector.Identifier> };
  /** The private key its receipts are signed with. Left out, one that dies with the process, so a receipt from before is checked by nobody. */
  readonly receipts?: KeyObject;
  /** Both left out, both are in memory. */
} & (Kept | { readonly [K in keyof Kept]?: never });

/** A receiver's host answers for it by its state. One that is paused or closing may come back, so only a deleted one says so (models/closing-receiver). */
export type ReceiverState = "active" | "paused" | "closing" | "deleted";
type Door = (message: Envelope) => Effect.Effect<Answer, TooEarly | NotNow>;
/** Models in one process that reach each other's doors. A real host fills `Peers` over a network, and keeps the keys it trusts. */
export interface LocalPeers extends PeersShape {
  readonly set: (source: string, state: ReceiverState) => void;
  /** Lets a running model be reached until its scope closes. Its key stays known after that. */
  readonly join: (source: string, key: KeyObject, door: Door) => Effect.Effect<void, never, Scope.Scope>;
}
export const localPeers = (): LocalPeers => {
  const keys = new Map<string, KeyObject>(), doors = new Map<string, Door>(), states = new Map<string, ReceiverState>();
  return {
    key: (source) => Effect.sync(() => keys.get(source) ?? null),
    deliver: Effect.fnUntraced(function* (to, message) {
      const state = states.get(to) ?? "active", door = doors.get(to);
      if (state === "deleted") return yield* new Gone({ source: to });
      if (state !== "active" || !door) return yield* new NotNow({ why: `${to} is ${state === "active" ? "not running" : state}` });
      return yield* door(message);
    }),
    set: (source, state) => { states.set(source, state); },
    join: (source, key, door) => Effect.acquireRelease(Effect.sync(() => { keys.set(source, key); doors.set(source, door); }), () => Effect.sync(() => { if (doors.get(source) === door) doors.delete(source); })),
  };
};

const RUNNER = "runner";
const proves = (known: readonly Known[]) => (e: Envelope): Effect.Effect<void, Unsigned> => {
  const theirs = known.filter((k) => k.actor === e.actor && k.as === e.entryclass);
  return theirs.some((k) => verify(null, Buffer.from(signedBytes(e)), k.publicKey, Buffer.from(e.signature, "base64")))
    ? Effect.void : Effect.fail(new Unsigned({ actor: e.actor, why: theirs.length ? "the signature is not theirs" : `nobody here signs ${e.entryclass} as ${e.actor}` }));
};

/** Every service a caller needs, with the model running: what its lines owe is started, and its deadlines ring. */
export const localModel = <P = never>(m: LocalModel<P>) => {
  const receipts = m.receipts ?? generateKeyPairSync("ed25519").privateKey, runner = generateKeyPairSync("ed25519");
  const host = Layer.effect(Host, Effect.map(m.keys ?? Effect.sync(memoryKeyring), (keys): HostShape => ({
    source: m.source, key: receipts, limits: m.limits ?? { perSigner: { lines: 10_000, windowSeconds: 60 }, envelopeBytes: 1_000_000 },
    // The last fold lives and dies with the process, so there is no text of it to seal or to let go.
    keys, ship: () => Effect.void, saved: savedIn({ store: { read: Effect.succeed(null), write: () => Effect.void, drop: Effect.void }, signs: { source: m.source, key: receipts }, keys }),
  })));
  const authority = Layer.succeed(Authority, { proves: proves([...m.signers, { actor: RUNNER, as: "observation", publicKey: runner.publicKey }]) });
  const sign = (r: Report): Envelope => {
    const parts = r.changes.map((c): Part => ({ salt: randomUUID(), text: JSON.stringify(c) }));
    const unsigned: Envelope = {
      id: r.id, source: r.source, time: r.time, actor: RUNNER, entryclass: "observation", events: r.events, accepts: null, declines: null,
      payloadDigest: payloadDigest(parts.map(partDigest)), payload: payloadText(parts), traceparent: null, signature: "",
    };
    return { ...unsigned, signature: signature(null, Buffer.from(signedBytes(unsigned)), runner.privateKey).toString("base64") };
  };
  const running = Layer.unwrap(Effect.gen(function* () {
    const rings = yield* Queue.sliding<Instant | null>(1);
    const host_runner = Layer.succeed(Runner, { sign: (r) => Effect.sync(() => sign(r)), alarm: (at) => Effect.asVoid(Queue.offer(rings, at)) });
    /** Settles once at the start, as any host does, then each time the earliest deadline comes. */
    const ringing = Effect.gen(function* () {
      // A key or a store that cannot be read now is asked again, because nobody else rings.
      const settled = settle().pipe(Effect.tapError((e) => Effect.logWarning("what this model owes could not be read and is asked again", e)), Effect.retry(again));
      yield* settled;
      let due = yield* Queue.take(rings);
      while (true) {
        const wait = due === null ? Effect.asSome(Queue.take(rings)) : Queue.take(rings).pipe(Effect.timeoutOption(Math.max(0, Date.parse(due) - (yield* Clock.currentTimeMillis))));
        const next = yield* wait;
        if (next._tag === "None") yield* settled;
        due = next._tag === "Some" ? next.value : yield* Queue.take(rings);
      }
    });
    /** Other models reach this one's door with this one's services, and nothing of the workflow that sends. */
    const joining = Effect.gen(function* () {
      if (!m.peers) return;
      const mine = yield* Effect.context<Effect.Services<ReturnType<typeof act>> | Scope.Scope>();
      yield* m.peers.join(m.source, createPublicKey(receipts), (message) => act(message).pipe(
        Effect.catch((e) => Effect.fail(e._tag === "TooEarly" ? e : new NotNow({ why: `${m.source} did not take it: ${"why" in e ? e.why : e.message || e._tag}` }))),
        Effect.updateContext((_: Context.Context<never>) => mine),
      ));
    });
    return Layer.effectDiscard(Effect.all([ready, Effect.forkScoped(keepChecked()), Effect.forkScoped(ringing), joining], { discard: true })).pipe(Layer.provideMerge(Layer.mergeAll(kernelPrograms, m.programs ?? Layer.empty)), Layer.provideMerge(host_runner));
  }));
  const base = Layer.mergeAll(host, authority, m.timeline ?? memoryTimeline(), KindRegistry.layer(m.products), processLayer, WorkflowEngine.layerMemory, m.peers ? Layer.succeed(Peers, m.peers) : Layer.empty);
  return Layer.provideMerge(running, m.pages ? Layer.provideMerge(Layer.provide(projected(m.pages.show), m.pages.in), base) : base);
};
