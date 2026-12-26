// Timeline emission for element-slot transitions and judge-only slot proposals (EE-302, EE-336, B1).
// Every admitted element-slot transition is appended as a hash-chained provenance line carrying the slot's RawEvent
// under its idempotency key. Refused or held transitions fail with typed Effect errors and write nothing.
import { Data, Effect } from "effect";
import type { Actor, NodeId } from "../../../../kernel/src/machine/machine.ts";
import { appendLine, type Appended, type ChainBroken, type RawEvent } from "../../platform/graph/timeline.ts";
import type { IoError, ParseError, Refused } from "../../core/effect/errors.ts";
import {
  elementSlot,
  slotNode,
  transitionActor,
  type ProposePayload,
  type SlotData,
  type SlotEvent,
  type SlotState,
} from "./element-slot.ts";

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

/** Builds the timeline RawEvent for one element-slot transition. Pure. */
export function slotRawEvent(element: string, slot: string, event: SlotEvent, payload: unknown): RawEvent {
  return { node: slotNode(element, slot), kind: event, payload };
}

const agentBlock = (actor: Actor): Record<string, unknown> => {
  switch (actor.kind) {
    case "person":
      return { kind: actor.verified ? "person" : "unverified", id: actor.id };
    case "agent":
      return { kind: "agent", id: actor.id, session: actor.session };
    case "worker":
      return { kind: "worker", id: actor.id, role: actor.role, token: actor.token };
    case "system":
      return { kind: "system", id: actor.id };
  }
};

/**
 * Steps the element-slot machine for the given actor and appends the admitted transition to the timeline.
 * Refused transitions fail with SlotTransitionRefused and held transitions fail with SlotTransitionHeld; neither writes.
 */
export const emitSlotTransition = Effect.fn("elementSlot.emitSlotTransition")(function* (
  input: EmitSlotTransitionInput,
): Effect.fn.Return<
  EmittedSlotTransition,
  SlotTransitionRefused | SlotTransitionHeld | IoError | ParseError | ChainBroken | Refused,
  "kernel/Files"
> {
  const payload = input.payload ?? {};
  const step = transitionActor(input.from, input.event, input.actor, payload);
  if (step.refused) {
    return yield* Effect.fail(
      new SlotTransitionRefused({
        element: input.element,
        slot: input.slot,
        event: input.event,
        actor: input.actor,
        rule: step.refused.rule,
        why: step.refused.why,
        message: `element-slot ${input.element}/${input.slot} refused ${input.event} (${step.refused.rule}): ${step.refused.why}`,
      }),
    );
  }
  if (step.held) {
    const why = elementSlot.events[input.event].why;
    return yield* Effect.fail(
      new SlotTransitionHeld({
        element: input.element,
        slot: input.slot,
        event: input.event,
        actor: input.actor,
        why,
        message: `element-slot ${input.element}/${input.slot} held ${input.event} for a person: ${why}`,
      }),
    );
  }
  const node = slotNode(input.element, input.slot);
  const raw = slotRawEvent(input.element, input.slot, input.event, payload);
  const line: Record<string, unknown> = {
    entity: node,
    activity: input.event,
    element: input.element,
    slot: input.slot,
    from: input.from.s,
    to: step.to.s,
    agent: agentBlock(input.actor),
    ...(input.at !== undefined ? { at: input.at } : {}),
  };
  const appended = yield* appendLine(input.dir, "provenance", line, [raw], input.key);
  return { node, from: input.from.s, to: step.to, appended };
});

/** Submits a slot proposal through the element-slot machine; only the judge actor is admitted. */
export const proposeSlot = (
  input: ProposeSlotInput,
): Effect.Effect<
  EmittedSlotTransition,
  SlotTransitionRefused | SlotTransitionHeld | IoError | ParseError | ChainBroken | Refused,
  "kernel/Files"
> => emitSlotTransition({ ...input, event: "propose" });
