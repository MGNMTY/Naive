/**
 * The way into the kernel for an application. It says what its things are and how they move (`NodeKind`), and hands them
 * over with its programs and its pages (`app`). A host starts it (`start`, in host.ts), and from then on it reads the model
 * (`look`), signs (`sign`) and sends (`act`). test/apps/reading-list is the shortest whole one.
 */
export * from "./host.ts";
export { app, does, product, type App, type Body, type Does, type Work } from "./start/start.ts";
export * from "./client/index.ts";
export { Gone, KeyInactive, NotNow, TooEarly, Unreadable, Unsigned, type Answer } from "./door/index.ts";
export { act, answerTo, Lost, NotDone, NotPerformed, type Step } from "./durable/durable.ts";
export { program, Cancelled, Failed, type Message, type SideEffect } from "./runs/program.ts";
export { Refused } from "./ports/errors.ts";
export { DraftAnswered, IdReused, SubjectMoved, type Envelope, type Line, type LineRef } from "./ports/timeline.ts";
export type { Projection } from "./projections/projection.ts";
export { provesKept } from "./client/kept.ts";
export type { Receipt } from "./ports/timeline-proofs.ts";
export type { AnyKind, Product } from "./registry/kind-registry.ts";
export { edgeWord, edgeWordsOf, wordsOf } from "./vocabulary/kernel-words.ts";
export { ERASES_OTHERS, ERASURE } from "./reads/index.ts";
export { causeKey, nodeId, parseNodeId, producer, type About, type Audience, type EventSpec, type FieldPath, type GuardCtx, type Instant, type KindId, type NodeId, type NodeKind, type Parsed, type Visibility } from "./machine/machine.ts";
export { aspectsOf, guard, none, type Aspects, type GoalReach, type GoalRef, type Guard, type GuardReads, type None } from "./machine/kind-aspects.ts";
/** With a star, because only then does a product that adds to `WordTypes` through this file add to the kernel's own. */
export type * from "./machine/words.ts";
