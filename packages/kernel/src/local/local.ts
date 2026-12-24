// A whole executable model in this process, for an application's own tests and its first run. It is the kernel's real
// door, timeline and durable work. What it leaves out is what a host is for: it keeps no key, nothing it holds is sealed, and no line is kept anywhere but the timeline it is given.

import { generateKeyPairSync, randomUUID, sign as signature, verify, type KeyObject } from "node:crypto";
import { Clock, Effect, Layer, Option, Queue, Schema } from "effect";
import * as WorkflowEngine from "effect/workflow/WorkflowEngine";
import { payloadText, type Signer } from "../client/index.ts";
import { Authority, Host, keepChecked, Opened, savedIn, Unsigned, type HostShape } from "../door/index.ts";
import { layer as kernelPrograms, Runner, settle, ticketsLayer, type Report } from "../durable/durable.ts";
import type { Instant } from "../machine/machine.ts";
import { memoryTimeline } from "../ports/timeline-memory.ts";
import { signedBytes, type Envelope } from "../ports/timeline.ts";
import { partDigest, payloadDigest, type Part } from "../reads/index.ts";
import { KindRegistry, type Product } from "../registry/kind-registry.ts";

/** Somebody the model knows, by the public half of their key. One actor may have several, so an application with a runner of its own signs beside the kernel's. */
export interface Known extends Pick<Signer, "actor" | "as"> { readonly publicKey: KeyObject }

export interface LocalModel<P> {
  readonly source: string;
  readonly products: readonly Product[];
  readonly signers: readonly Known[];
  /** The bodies `perform` gives the products' programs. */
  readonly programs?: Layer.Layer<never, never, P>;
  /** Left out, the lines are in memory. */
  readonly timeline?: ReturnType<typeof memoryTimeline>;
  readonly limits?: HostShape["limits"];
  /** The private key its receipts are signed with. Left out, one that dies with the process, so a receipt from before is checked by nobody. */
  readonly receipts?: KeyObject;
}

const RUNNER = "runner";
const opened = Schema.decodeUnknownOption(Schema.fromJsonString(Opened));
const proves = (known: readonly Known[]) => (e: Envelope): Effect.Effect<void, Unsigned> => {
  const theirs = known.filter((k) => k.actor === e.actor && k.as === e.entryclass);
  return theirs.some((k) => verify(null, Buffer.from(signedBytes(e)), k.publicKey, Buffer.from(e.signature, "base64")))
    ? Effect.void : Effect.fail(new Unsigned({ actor: e.actor, why: theirs.length ? "the signature is not theirs" : `nobody here signs ${e.entryclass} as ${e.actor}` }));
};

/** Every service a caller needs, with the model running: what its lines owe is started, and its deadlines ring. */
export const localModel = <P = never>(m: LocalModel<P>) => {
  const receipts = m.receipts ?? generateKeyPairSync("ed25519").privateKey, runner = generateKeyPairSync("ed25519");
  const host = Layer.succeed(Host, {
    source: m.source, key: receipts, limits: m.limits ?? { perSigner: { lines: 10_000, windowSeconds: 60 }, envelopeBytes: 1_000_000 },
    // A payload that does not open is not what anybody signed, so it opens to nothing and the door says that.
    open: (payload) => Effect.succeed(Option.getOrElse(opened(payload), () => ({ digests: [], parts: [] }))), ship: () => Effect.void,
    // It holds no key to destroy and starts with nothing kept, so the last fold lives and dies with the process.
    saved: savedIn({ mark: Effect.succeed(""), read: Effect.succeed(null), write: () => Effect.void }, { source: m.source, key: receipts }),
  });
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
      yield* settle();
      let due = yield* Queue.take(rings);
      while (true) {
        const wait = due === null ? Effect.asSome(Queue.take(rings)) : Queue.take(rings).pipe(Effect.timeoutOption(Math.max(0, Date.parse(due) - (yield* Clock.currentTimeMillis))));
        const next = yield* wait;
        if (next._tag === "None") yield* settle();
        due = next._tag === "Some" ? next.value : yield* Queue.take(rings);
      }
    });
    return Layer.effectDiscard(Effect.andThen(Effect.forkScoped(keepChecked()), Effect.forkScoped(ringing))).pipe(Layer.provideMerge(Layer.mergeAll(kernelPrograms, m.programs ?? Layer.empty)), Layer.provideMerge(host_runner));
  }));
  const base = Layer.mergeAll(host, authority, m.timeline ?? memoryTimeline(), KindRegistry.layer(m.products), ticketsLayer, WorkflowEngine.layerMemory);
  return Layer.provideMerge(running, base);
};
