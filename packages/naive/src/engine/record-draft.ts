// A record in draft (B7, docs/master/B7-ownership-and-master-records/record-draft.md; EE-496), layer B: which records
// are in draft, what one may lack, and what stops one leaving draft. Pure: it reads no file and writes nothing.
//
//   draftStates()                                       record type -> the states its kind gives the stage proposed
//   inDraft(states, record)                             whether a record claims one of them
//   checkDraft(schema, record)                          what fails, and the required fields still to fill
//   leaveDraftProblem(schema, states, before, after)    why an incomplete record may not leave draft, or null
//   canBeDraft(type)                                    whether a record of this type can be in draft at all
//   readsAsMissing(type, file, record)                  why a reader treats a record in draft as missing, or null
//   draftsLine(reasons)                                 those reasons as one line, the first few and a count
//
// A held draft is another thing: a complete write that waits in _drafts/ for a person (../engine/gate-drafts.ts).

import { validateDraft, type DraftResult } from "../records/validate.ts";
import { KINDS } from "./kinds/index.ts";

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The states of a kind that mean its record is not official yet: every state at the stage proposed. */
export function proposedStates(states: Readonly<Record<string, { readonly stage: string }>>): readonly string[] {
  return Object.entries(states).flatMap(([s, spec]) => (spec.stage === "proposed" ? [s] : []));
}

/** Each record type whose whole record is a node, with its draft states. A type that is absent here is never in draft. */
export function draftStates(): ReadonlyMap<string, readonly string[]> {
  const out = new Map<string, readonly string[]>();
  for (const kind of KINDS) {
    if (kind.source !== "events" || !kind.stored || kind.stored.parts !== undefined) continue;
    out.set(kind.stored.record, proposedStates(kind.states));
  }
  return out;
}

/** Whether a record is in draft: it writes a status, and its kind gives that state the stage proposed. */
export function inDraft(states: readonly string[] | undefined, record: unknown): boolean {
  return isObj(record) && typeof record.status === "string" && (states?.includes(record.status) ?? false);
}

/**
 * A record in draft against its schema: every failure but a missing required field, and the fields still to fill. A
 * missing `id` stays a failure, because a draft is a draft of something.
 */
export function checkDraft(schema: string, record: unknown): DraftResult {
  const r = validateDraft(schema, record);
  if (!r.to_fill.includes("id")) return r;
  const line = "(root): 'id' is a required property, in a draft too\n";
  return { status: r.status === 2 ? 2 : 1, stdout: r.status === 0 ? line : r.stdout + line, stderr: r.stderr, to_fill: r.to_fill.filter((f) => f !== "id") };
}

/**
 * Why a write may not take a record out of draft, or null when it may or does not try to: `before` is in draft,
 * `after` is not, and required fields of `after` are still to fill. Read when the write lands, never when a form opened.
 */
export function leaveDraftProblem(schema: string, states: readonly string[] | undefined, before: unknown, after: unknown): string | null {
  if (!inDraft(states, before) || inDraft(states, after)) return null;
  const left = checkDraft(schema, after).to_fill;
  return left.length ? `the record is in draft and leaves it only when it is complete, still to fill: ${left.join(", ")}` : null;
}

/** A record type as a reader names it: its id and its schema. An imported handle is one, and so is what a path matches. */
export interface TypeRead { readonly id: string; readonly schema: string | null }

let known: ReadonlyMap<string, readonly string[]> | undefined;
/** The draft states of one record type. The kinds do not change while a process runs, so they are read once. */
const statesOf = (type: TypeRead | null): readonly string[] | undefined => type ? (known ??= draftStates()).get(type.id) : undefined;

/** Whether a record of this type can be in draft: its kind has a state at the stage proposed. */
export function canBeDraft(type: TypeRead | null): boolean {
  return (statesOf(type)?.length ?? 0) > 0;
}

/**
 * Why a program or a prerequisite treats the record in `file` as missing (DR-10), or null when it is not in draft. The
 * reason names the file and what is still to fill, so the reader is sent to the draft and never told to write another.
 */
export function readsAsMissing(type: TypeRead | null, file: string, record: unknown): string | null {
  if (!inDraft(statesOf(type), record)) return null;
  const { status, stdout, stderr, to_fill } = type?.schema ? checkDraft(type.schema, record) : { status: 0, stdout: "", stderr: "", to_fill: [] };
  const left = [
    ...(status === 0 ? [] : [`it fails its schema: ${(stdout || stderr).trim().split("\n")[0]}`]),
    ...(to_fill.length ? [`still to fill: ${to_fill.join(", ")}`] : []),
  ];
  return `${file} is in draft, so it does not count yet, ${left.join(", ") || "and nothing is still to fill: it counts once it is moved out of draft"}`;
}

/** The reasons as one line: the first three, and how many more there are. */
export function draftsLine(reasons: readonly string[]): string {
  return [...reasons.slice(0, 3), ...(reasons.length > 3 ? [`and ${reasons.length - 3} more in draft`] : [])].join("; ");
}
