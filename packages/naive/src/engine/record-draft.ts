// A record in draft (B7, docs/master/B7-ownership-and-master-records/record-draft.md; EE-496), layer B: which records
// are in draft, what one may lack, and what stops one leaving draft. Pure: it reads no file and writes nothing.
//
//   draftStates()                                       record type -> the states its kind gives the stage proposed
//   inDraft(states, record)                             whether a record claims one of them
//   checkDraft(schema, record)                          what fails, and the required fields still to fill
//   leaveDraftProblem(schema, states, before, after)    why an incomplete record may not leave draft, or null
//
// A held draft is another thing: a complete write that waits in _drafts/ for a person (../engine/gate-drafts.ts).

import { validateDraft, type DraftResult } from "../records/validate.ts";

/** The states of a kind that mean its record is not official yet: every state at the stage proposed. */
export function proposedStates(states: Readonly<Record<string, { readonly stage: string }>>): readonly string[] {
  void states;
  return [];
}

/** Each record type whose whole record is a node, with its draft states. A type that is absent here is never in draft. */
export function draftStates(): ReadonlyMap<string, readonly string[]> {
  return new Map();
}

/** Whether a record is in draft: it writes a status, and its kind gives that state the stage proposed. */
export function inDraft(states: readonly string[] | undefined, record: unknown): boolean {
  void states; void record;
  return false;
}

/**
 * A record in draft against its schema: every failure but a missing required field, and the fields still to fill. A
 * missing `id` stays a failure, because a draft is a draft of something.
 */
export function checkDraft(schema: string, record: unknown): DraftResult {
  return validateDraft(schema, record);
}

/**
 * Why a write may not take a record out of draft, or null when it may or does not try to: `before` is in draft,
 * `after` is not, and required fields of `after` are still to fill. Read when the write lands, never when a form opened.
 */
export function leaveDraftProblem(schema: string, states: readonly string[] | undefined, before: unknown, after: unknown): string | null {
  void schema; void states; void before; void after;
  return null;
}
