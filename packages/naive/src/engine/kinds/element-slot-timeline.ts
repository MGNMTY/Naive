// Timeline emission for element-slot transitions and judge-only slot proposals (EE-302, EE-336, B1).
// Skeleton stub: bodies are implemented in the build commit on top of this skeleton.
import { Data, Effect } from "effect";
import type { Actor, NodeId } from "../../platform/graph/machine.ts";
import type { Appended, RawEvent } from "../../platform/graph/timeline.ts";
import type { ChainBroken } from "../../platform/graph/timeline.ts";
import type { IoError, ParseError, Refused } from "../../core/effect/errors.ts";
import type { ProposePayload, SlotData, SlotEvent, SlotState } from "./element-slot.ts";

export class SlotTransitionRefused extends Data.TaggedError("SlotTransitionRefused")<{
  readonly element: string;
  readonly slot: string;
  readonly event: SlotEvent;
  readonly actor: Actor;
  readonly rule: string;
  readonly why: string;
  readonly message: string;
}> {}

export class SlotTransitionHeld extends Data.TaggedError("SlotTransitionHeld")<{
  readonly element: string;
  readonly slot: string;
  readonly event: SlotEvent;
  readonly actor: Actor;
  readonly why: string;
  readonly message: string;
}> {}

export interface SlotStateValue {
  readonly s: SlotState;
  readonly data: SlotData;
}

export interface EmitSlotTransitionInput {
  readonly dir: string;
  readonly element: string;
  readonly slot: string;
  readonly from: SlotStateValue;
  readonly event: SlotEvent;
  readonly actor: Actor;
  readonly payload?: unknown;
  readonly at?: string;
  readonly key: string;
}

export interface ProposeSlotInput {
  readonly dir: string;
  readonly element: string;
  readonly slot: string;
  readonly from: SlotStateValue;
  readonly actor: Actor;
  readonly payload: ProposePayload;
  readonly at?: string;
  readonly key: string;
}

export interface EmittedSlotTransition {
  readonly node: NodeId;
  readonly from: SlotState;
  readonly to: SlotStateValue;
  readonly appended: Appended;
}

export function slotRawEvent(_element: string, _slot: string, _event: SlotEvent, _payload: unknown): RawEvent {
  throw new Error("not built");
}

export const emitSlotTransition = (
  _input: EmitSlotTransitionInput,
): Effect.Effect<
  EmittedSlotTransition,
  SlotTransitionRefused | SlotTransitionHeld | IoError | ParseError | ChainBroken | Refused,
  "naive/VentureFs"
> => Effect.die("not built");

export const proposeSlot = (
  _input: ProposeSlotInput,
): Effect.Effect<
  EmittedSlotTransition,
  SlotTransitionRefused | SlotTransitionHeld | IoError | ParseError | ChainBroken | Refused,
  "naive/VentureFs"
> => Effect.die("not built");
