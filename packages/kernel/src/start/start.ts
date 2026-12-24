// The one way to run an application on the kernel. The application is a value: its kinds, the bodies of its programs and
// its pages, with nothing running in it. The host is a value too: where everything is kept, who may sign, and the
// services that reach the outside world. `start` puts the one on the other and gives back two verbs, `act` and `look`.
// Nothing else of the running model is handed out, so nobody who holds it can write a line past the door.

import { verify, type KeyObject } from "node:crypto";
import { Data, Effect, Layer, Schedule, Scope } from "effect";
import type { WorkflowEngine } from "effect/workflow/WorkflowEngine";
import { look, type Reader, type Time } from "../client/index.ts";
import { receiptKey, type SavedStore } from "../door/index.ts";
import { act, perform, type NotDone, type Step } from "../durable/durable.ts";
import { workedOn } from "../durable/message.ts";
import { localModel, type Known, type LocalModel } from "../local/local.ts";
import type { NodeId } from "../machine/machine.ts";
import type { Keyring } from "../ports/keyring.ts";
import type { Envelope, Timeline } from "../ports/timeline.ts";
import { keepProjected, type Projection, type Projector } from "../projections/projection.ts";
import { KindRegistry, type AnyKind, type Product } from "../registry/kind-registry.ts";
import type { Cancelled, Program } from "../runs/program.ts";
import type { RunKey } from "../runs/run-key.ts";

// ---------------------------------------------------------------- what an application hands over

/** What a program works on: the node as it stood when the run began, and the run. `data` is empty once the person it was about was erased. */
export interface Work { readonly node: NodeId; readonly s: string; readonly data: Readonly<Record<string, unknown>>; readonly key: RunKey }
/** What a program does. It reaches the world through `step` alone, and only by the services its program names. */
export type Body<N> = (
  work: Work, step: <R1 = never, R2 = never, R3 = never>(it: Step<R1, R2, R3>) => Effect.Effect<void, NotDone | Cancelled, R1 | R2 | R3>,
) => Effect.Effect<void, NotDone | Cancelled, N>;
export interface Does<N> { readonly program: Program<string, unknown>; readonly body: Body<N> }
/** A program with its body. tsc refuses a body that needs a service the program does not name. */
export const does = <Tag extends string, N>(program: Program<Tag, N>, body: Body<NoInfer<N>>): Does<N> => ({ program, body });

export interface App<D extends Does<unknown> = never> {
  readonly products: readonly Product[];
  /** The outside work its kinds ask for. */
  readonly programs?: readonly D[];
  /** What it keeps written for somebody who reads it elsewhere. */
  readonly pages?: readonly Projection[];
}
export const app = <D extends Does<unknown> = never>(it: App<D>): App<D> => it;
/** A product of these kinds, which each say their own types. What a kind skips or breaks is refused when the application starts. */
export const product = (name: string, kinds: readonly { readonly id: AnyKind["id"]; readonly source: AnyKind["source"] }[], more: Partial<Pick<Product, "words" | "holds">> = {}): Product =>
  ({ product: name, words: [], ...more, kinds: kinds as readonly unknown[] as readonly AnyKind[] });

// ---------------------------------------------------------------- what a host offers

/** Everything a running model keeps. Only the lines and the keys cannot be made again from the rest. */
export interface Kept {
  readonly timeline: Layer.Layer<typeof Timeline.Identifier>;
  readonly keys: Keyring;
  /** The private key it signs receipts with. */
  readonly receipts: KeyObject;
  readonly saved: SavedStore;
  readonly projector: Layer.Layer<typeof Projector.Identifier>;
  readonly engine: Layer.Layer<WorkflowEngine>;
}
export interface Host<N, E = never> extends Pick<LocalModel<never>, "source" | "signers" | "limits" | "peers"> {
  /** The outside world, as this host reaches it. */
  readonly services: Layer.Layer<N>;
  /** Opened once at each start. */
  readonly kept: Effect.Effect<Kept, E>;
}

// ---------------------------------------------------------------- what comes back

/** The runtime was stopped. Nothing was read and nothing changed. */
export class Stopped extends Data.TaggedError("Stopped")<{ readonly source: string }> {}

type Services = Layer.Success<ReturnType<typeof localModel>>;
/** A signature over some bytes, by somebody who says who they are. */
export interface Claim { readonly actor: string; readonly bytes: Uint8Array; readonly signature: Uint8Array }

/** An application that runs. When its scope closes it stops, and both verbs fail with `Stopped`. */
export interface Running {
  readonly source: string;
  /** Every kind it has, the kernel's own among them. */
  readonly kinds: readonly string[];
  /** The public half of the key it signs receipts with. */
  readonly receiptKey: KeyObject;
  readonly envelopeBytes: number;
  /** Sends a signed act through the door. */
  readonly act: (envelope: Envelope) => Effect.Effect<Effect.Success<ReturnType<typeof act>>, Effect.Error<ReturnType<typeof act>> | Stopped>;
  /** The model as this reader may see it. In one process the caller answers for who the reader is. Elsewhere, ask `whose` first. */
  readonly look: (reader?: Reader | null, time?: Time) => Effect.Effect<Effect.Success<ReturnType<typeof look>>, Effect.Error<ReturnType<typeof look>> | Stopped>;
  /** The reader whose key made this signature, or null. */
  readonly whose: (claim: Claim) => Reader | null;
}

export const ENVELOPE_BYTES = 1_000_000;
const LIMITS: NonNullable<LocalModel<never>["limits"]> = { perSigner: { lines: 10_000, windowSeconds: 60 }, envelopeBytes: ENVELOPE_BYTES };
/** A store that failed is asked again, so a run waits for it and never ends on it. */
const until = <A, E, R>(ask: Effect.Effect<A, E, R>) => Effect.orDie(Effect.retry(ask, Schedule.min([Schedule.exponential("1 second"), Schedule.spaced("1 minute")])));
/** The services of what `does` holds. A host that lacks one is refused by tsc, and by `ready` past it. */
export type Needs<D> = D extends Does<infer N> ? N : never;

/** The body's type leaves out what the kernel itself gives a step, so no body can ask for the timeline. The cast is where that is given. */
const performed = <N>({ program, body }: Does<N>) => perform(program, (key, step) => Effect.flatMap(until(workedOn(key)), (n) =>
  body({ node: key.node as NodeId, s: n?.s ?? "", data: (n?.data ?? {}) as Work["data"], key }, step as Parameters<Body<N>>[1])));

/**
 * What `start` builds, with every part of the model showing: the lines, the keys and the door's own services. The kernel's
 * tests read the lines through it. An application never sees it, because whoever holds the timeline can write past the door.
 */
export const layerOf = <E, D extends Does<unknown> = never>(it: App<D>, host: Host<Needs<D>, E>) => Layer.unwrap(Effect.map(host.kept, ({ timeline, keys, receipts, saved, projector, engine }) => Layer.merge(projector, localModel({
  source: host.source, signers: host.signers, limits: host.limits ?? LIMITS, receipts, saved, engine, timeline, keys: Effect.succeed(keys), products: it.products, ...(host.peers ? { peers: host.peers } : {}),
  programs: Layer.mergeAll(Layer.empty, ...(it.programs ?? []).map(performed)).pipe(Layer.provide(host.services as Layer.Layer<unknown>)) as Layer.Layer<never, never, Services>,
}))));

export const start = Effect.fn("kernel/start")(function* <E, D extends Does<unknown> = never>(it: App<D>, host: Host<Needs<D>, E>) {
  const { source, signers, limits = LIMITS } = host;
  // A map of its own, so two models started in one place share no layer, and so no engine.
  const context = yield* Layer.buildWithMemoMap(layerOf(it, host), Layer.makeMemoMapUnsafe(), yield* Scope.Scope);
  yield* Effect.forkScoped(keepProjected(it.pages ?? []).pipe(Effect.provide(context)));
  let on = true;
  yield* Effect.addFinalizer(() => Effect.sync(() => { on = false; }));
  const whileOn = <A, X>(does: Effect.Effect<A, X, Services>): Effect.Effect<A, X | Stopped> =>
    Effect.suspend((): Effect.Effect<A, X | Stopped> => (on ? Effect.provide(does, context) : Effect.fail(new Stopped({ source }))));
  return {
    source, kinds: [...(yield* Effect.provide(KindRegistry, context)).kinds.keys()], receiptKey: yield* Effect.provide(receiptKey, context), envelopeBytes: limits.envelopeBytes,
    act: (envelope) => whileOn(act(envelope)), look: (reader, time) => whileOn(look(reader, time)),
    whose: ({ actor, bytes, signature }) => {
      const k = signers.find((s) => s.actor === actor && verify(null, bytes, s.publicKey, signature));
      return k ? { actor, as: k.as } : null;
    },
  } satisfies Running as Running;
});
