// The mark a program's run puts on its own write at the door (EE-531). The door trusts the word `via: "program"` to tell
// code from an agent when a record's lifecycle is asked, and a caller can say a word. What passes a decision class needs
// more than a word: only the runner (packages/naive/src/engine/program/run.ts) calls asProgramRun, and the mark is a
// symbol, as the signal projector's is (packages/naive/src/router/acting.ts), so no JSON body, CLI flag, MCP tool, HTTP
// header or environment variable can carry it. A kit and a batch copy a call's fields and then set their own `via`, and a
// mark counts only beside the runner's `via`, so a marked call handed to either is an agent's.
//
// It names the run and the task, which the door writes on the record's provenance line as the session `run:<run>/<task>`:
// what the next write reads to know that no person has acted (packages/naive/src/engine/gate-program.ts).

/** The run and the task of it that make a write. `corrects` marks a change, which the runner has checked, of a record the task's own process raised. `beside` is set by a rerun: a record a person stands behind then stays in force, and the write waits (EE-597). */
export type ProgramRun = { readonly run: string; readonly task: string; readonly corrects?: true; readonly beside?: true };

export const PROGRAM_RUN: unique symbol = Symbol("naive.program-run");
/** What a router call may carry. */
export type Marked = { readonly via?: string; readonly [PROGRAM_RUN]?: ProgramRun };

/** The session a run's write is logged under. */
export const runSession = (by: ProgramRun): string => `run:${by.run}/${by.task}`;
/** Whether a logged session is a run's. */
export const isRunSession = (session: unknown): boolean => typeof session === "string" && /^run:[^/]+\/.+$/.test(session);

/** A router call made as one task of a program's run. Only the program runner calls this. */
export const asProgramRun = <T extends object>(args: T, by: ProgramRun): T & { via: "program"; [PROGRAM_RUN]: ProgramRun } =>
  ({ ...args, via: "program", [PROGRAM_RUN]: by });

/** The run that makes a call, or null for every call the runner did not mark. */
export const programRunOf = (a: Marked | null | undefined): ProgramRun | null => (a?.via === "program" ? a[PROGRAM_RUN] ?? null : null);
