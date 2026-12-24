/**
 * The way into the kernel for an application. It says what its things are and how they move (`NodeKind`), brings them
 * as a `Product`, and then reads the model (`look`), signs (`sign`) and sends (`act`). A host fills the ports: the
 * hosted Naive platform does it for a real one, and `localModel` in this process.
 */
export * from "./client/index.ts";
export { localModel, localPeers, type Known, type LocalModel, type LocalPeers, type ReceiverState } from "./local/local.ts";
export { admit, Authority, Gone, Host, KeyInactive, NotNow, Peers, receiptKey, TooEarly, Unreadable, Unsigned, type Answer, type PeersShape } from "./door/index.ts";
export { act, answerTo, Lost, NotDone, NotPerformed, perform, Runner, settle, type Step } from "./durable/durable.ts";
export { program, Cancelled, Failed, type Message, type SideEffect } from "./runs/program.ts";
export { Refused } from "./ports/errors.ts";
export { DraftAnswered, IdReused, SubjectMoved, Timeline, type Envelope, type Line, type LineRef } from "./ports/timeline.ts";
export { memoryTimeline } from "./ports/timeline-memory.ts";
export { filesTimeline } from "./ports/timeline-files.ts";
export { filesEngine } from "./durable/engine-files.ts";
export { filesKeyring, memoryKeyring, type Keyring } from "./ports/keyring.ts";
export { keepProjected, project, Projector, type Projection } from "./projections/projection.ts";
export { filesProjector } from "./projections/projector-files.ts";
export { NodeFs } from "./ports/fs.ts";
export { provesKept } from "./client/kept.ts";
export type { Receipt } from "./ports/timeline-proofs.ts";
export { KindRegistry, type AnyKind, type Product } from "./registry/kind-registry.ts";
export { edgeWord, edgeWordsOf, wordsOf } from "./vocabulary/kernel-words.ts";
export { ERASES_OTHERS, ERASURE } from "./reads/index.ts";
export { causeKey, nodeId, parseNodeId, producer, type About, type Audience, type EventSpec, type FieldPath, type GuardCtx, type Instant, type KindId, type NodeId, type NodeKind, type Parsed, type Visibility } from "./machine/machine.ts";
export { aspectsOf, guard, none, type Aspects, type GoalReach, type GoalRef, type Guard, type GuardReads, type None } from "./machine/kind-aspects.ts";
/** With a star, because only then does a product that adds to `WordTypes` through this file add to the kernel's own. */
export type * from "./machine/words.ts";
