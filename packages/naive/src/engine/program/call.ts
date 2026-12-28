// A call for one record (docs/master/B15-programs/work-that-runs-alone.md, sections 2 to 4). A call names a record type
// and what the record is about, and names a task only when a person picked one of several that create the type. The one
// task that creates the type answers it: its process's program runs that task and nothing beside it (./run.ts, runCall),
// and the caller gets the record. A task that only modifies the type is never asked. A second call for the same record
// waits for the first and then reads what it made (OneTaskCall.tla, MadeOnce; otc-noclaim.cfg is the bug).

import { Data, Effect, Schedule } from "effect";
import type { NaiveError } from "../../core/effect/errors.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { completes } from "./ask-first.ts";
import { importRecord } from "./import.ts";
import type { Program } from "./program.ts";
import { runProgram, type WaitAnswer } from "./run.ts";

/** The task that creates a record type, and the program it belongs to. */
export type Creator = { readonly program: Program; readonly task: string };

/** Every task of the given programs that creates the record type. A task that modifies it is not one, nor is a person task that only completes what another task works out (./ask-first.ts). Pure. */
export const creatorsOf = (programs: readonly Program[], record: Pick<RecordHandle, "id">): readonly Creator[] =>
  programs.flatMap((program) => Object.values(program.activities).flatMap((a) => Object.entries(a.tasks).flatMap(([task, t]) =>
    "act" in t && t.act?.act === "create" && t.act.record.id === record.id && !completes(a, task) ? [{ program, task }] : [])));

/** No task creates the record type, so the call becomes a need. */
export class NoCreator extends Data.TaggedError("NoCreator")<{ readonly record: string; readonly message: string }> {}
/** More than one task creates the record type, so the call waits at the type's owner until a person picks. */
export class SeveralCreators extends Data.TaggedError("SeveralCreators")<{ readonly record: string; readonly tasks: readonly string[]; readonly message: string }> {}
/** The call names a task that does not create the record type, so nothing runs. */
export class NotACreator extends Data.TaggedError("NotACreator")<{ readonly record: string; readonly task: string; readonly tasks: readonly string[]; readonly message: string }> {}
/** The creating task has no input to work from. The requests it raised are named, and the call can be made again once they are answered. */
export class InputMissing extends Data.TaggedError("InputMissing")<{ readonly record: string; readonly wants: readonly string[]; readonly message: string }> {}
/** The creating task waits on a person. `wait` is what the person answers; the call made again with the answer carries on. */
export class WaitsOnPerson extends Data.TaggedError("WaitsOnPerson")<{ readonly record: string; readonly run: string | null; readonly wait: string | null; readonly message: string }> {}
/** A person ended the call, so no record was made. */
export class EndedByPerson extends Data.TaggedError("EndedByPerson")<{ readonly record: string; readonly message: string }> {}

/** What a caller asks for: the record type, what it is about, the element that asks, and the task a person picked when several create the type. */
export type Want = { readonly record: RecordHandle; readonly about: string; readonly by: string; readonly task?: string; readonly answer?: WaitAnswer };

/** How long a second call waits for the first one on the same record: every 50 ms, up to 30 seconds. An unvalidated prior. */
const UNTIL_FREE = Schedule.spaced("50 millis").pipe(Schedule.upTo({ duration: "30 seconds" }));

/** Gets one record from the task that creates it, in the business at `dir`. */
export const call = Effect.fn("program.call")(function* (programs: readonly Program[], dir: string, want: Want) {
  const record = want.record.id, about = `the ${record} about ${want.about}`;
  const creators = creatorsOf(programs, want.record);
  const tasks = creators.map((c) => c.task), named = tasks.join(" and ");
  if (!creators.length) return yield* new NoCreator({ record, message: `no task creates a ${record}` });
  const [one, ...others] = want.task === undefined ? creators : creators.filter((c) => c.task === want.task);
  if (!one) return yield* new NotACreator({ record, task: want.task ?? "", tasks, message: `${want.task} does not create a ${record}; ${named} ${tasks.length === 1 ? "does" : "do"}` });
  if (others.length) return yield* new SeveralCreators({ record, tasks, message: `${named} each create a ${record}, so a person picks one and the call names it` });
  const trace = yield* runProgram(one.program, dir, { call: { task: one.task, about: want.about, by: want.by }, ...(want.answer ? { answer: want.answer } : {}) }).pipe(
    Effect.retry({ schedule: UNTIL_FREE, while: (e: NaiveError) => e._tag === "Refused" && e.rule === "one-run" }));
  if (trace.wants?.length) return yield* new InputMissing({ record, wants: trace.wants, message: `${about}: ${trace.why}` });
  if (trace.outcome === "waiting") return yield* new WaitsOnPerson({ record, run: trace.run ?? null, wait: trace.waitsOn ?? null, message: `${about}: ${trace.why}` });
  const made = trace.made;
  if (!made) return yield* new EndedByPerson({ record, message: `${about}: ${trace.why}` });
  const found = yield* importRecord(dir, want.record, { element: want.by, run: "call" }, { required: false, today: "" });
  const got = found._tag === "Some" ? found.value.find((r) => r.id === made.id) : undefined;
  return got ?? (yield* new EndedByPerson({ record, message: `${about}: ${made.id} was made and is gone` }));
});
