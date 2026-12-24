/**
 * The one way into the kernel. An application says what its things are and how they move (`NodeKind`), and hands them
 * over with its programs and its pages (`app`). Whoever runs it starts it on a host (`start`), and from then on it is
 * used by two verbs, `act` with a signed envelope (`sign`) and `look`, in this process or over HTTP (`serve`).
 * test/apps/reading-list is the shortest whole one. The parts a host is made of are in host.ts, and no application needs one.
 */
export * from "./start/index.ts";
export { app, does, product, Stopped, type App, type Body, type Claim, type Does, type Host, type Kept, type Running, type Work } from "./start/start.ts";
export type { Known } from "./local/local.ts";
export { envelopeOf, sign, type Act, type Ask, type Signer } from "./client/sign.ts";
export { signRead, type What } from "./client/read.ts";
export type { Happened, Reader, Seen, Time, View, Waiting } from "./client/index.ts";
export { Gone, KeyInactive, NotNow, TooEarly, Unreadable, Unsigned, type Answer } from "./door/index.ts";
export { Lost, NotDone, NotPerformed, type Step } from "./durable/durable.ts";
export { program, Cancelled, Failed, type Message, type SideEffect } from "./runs/program.ts";
export { Refused } from "./ports/errors.ts";
export { DraftAnswered, IdReused, SubjectMoved, type Envelope, type Line, type LineRef } from "./ports/timeline.ts";
export type { Projection } from "./projections/projection.ts";
export { provesKept } from "./client/kept.ts";
export type { Receipt } from "./ports/timeline-proofs.ts";
export type { AnyKind, Product } from "./registry/kind-registry.ts";
export { edgeWord, edgeWordsOf, wordsOf } from "./vocabulary/kernel-words.ts";
export { ERASES_OTHERS, ERASURE } from "./reads/index.ts";
export { causeKey, nodeId, parseNodeId, producer, type About, type Audience, type DerivedKind, type EventSpec, type FieldPath, type GuardCtx, type Instant, type KindId, type NodeId, type NodeKind, type Parsed, type Visibility } from "./machine/machine.ts";
export { aspectsOf, guard, none, type Aspects, type GoalReach, type GoalRef, type Guard, type GuardReads, type None } from "./machine/kind-aspects.ts";
/** With a star, because only then does a product that adds to `WordTypes` through this file add to the kernel's own. */
export type * from "./machine/words.ts";
