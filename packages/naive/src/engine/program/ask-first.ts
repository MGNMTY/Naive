// A record that only a person can complete, asked for before it exists
// (docs/master/B15-programs/asking-before-a-record-exists.md). This is the shape alone: nothing here is built, the runner
// does not read `leaves` yet, no program uses it, and the two bodies refuse. A person has not agreed it.
// What it has to do is the checked model docs/master/B15-programs/models/ask-first/AskFirst.tla.

import { Effect } from "effect";
import { CannotRun, type NaiveError } from "../../core/effect/errors.ts";
import type { ComputeTask, GenerateTask, PersonTask, Rec } from "./program.ts";

/**
 * The fields of a new record that code and the model may not fill, because only a person can say them. The task then
 * writes nothing: the run keeps what it worked out, and the person task after it in the same activity, whose act creates
 * the same record type, asks for the rest. With no field named, the record is complete and still waits for a yes.
 */
export type Leaves = { readonly leaves: readonly string[] };
/** A task that makes a new record and leaves these fields to a person. */
export const leaving = <T extends ComputeTask | GenerateTask>(t: T, leaves: Leaves["leaves"]): T & Leaves => ({ ...t, leaves });

/** A record worked out and not written: it is in the run, and no guard, check, task or other run sees it. */
export type Proposal = {
  readonly place: string;
  readonly id: string;
  readonly value: Rec["value"];
  /** The fields still to say. */
  readonly leaves: readonly string[];
  /** The versions it was worked out from, as `route@version`. When one moves, it is worked out again before it is asked about. */
  readonly basedOn: readonly string[];
};

const notBuilt = (what: string) => new CannotRun({ message: `${what} is not built` });

/** Checks what a task worked out, keeps it in the run, and refuses anything wrong with it but the fields it leaves. */
export const propose = Effect.fn("program.propose")(function* (t: (ComputeTask | GenerateTask) & Leaves, rec: Rec, basedOn: readonly string[]): Effect.fn.Return<Proposal, NaiveError> {
  void rec; void basedOn;
  return yield* notBuilt(`leaving ${t.leaves.join(", ")} of ${t.writes} to a person`);
});

/** Writes the whole record as the person who said the rest, once, or says why it cannot be written. */
export const complete = Effect.fn("program.complete")(function* (t: PersonTask, p: Proposal, said: Rec["value"], by: string): Effect.fn.Return<Rec, NaiveError> {
  void t; void said;
  return yield* notBuilt(`writing ${p.place}/${p.id} as ${by}`);
});
