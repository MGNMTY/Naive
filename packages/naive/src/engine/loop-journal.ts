// The loop's watch journal (EE-183): what `naive loop watch` keeps on disk so a restart picks up where it stopped
// (packages/naive/src/engine/loop.ts). One file per venture, `.naive/loop-watch.json`, written through VentureFs:
//
//   { "every_ms": 900000, "last_tick": "<iso>", "next_tick": "<iso>",
//     "started": [ { "workflow": "strategy/intake", "occurrence": "run-strategy-intake-first", "at": "<iso>", "role": "strategy-agent" } ] }
//
// Two things are kept, and nothing else. The position is `every_ms`, `last_tick` and `next_tick`: a watch that starts
// again ticks when the interval says, not at once, so a restart does not run a tick the interval has already had
// (`dueIn`). The journal's `started` list is the occurrences a tick began to start and had not settled: each one is
// written before the harness is asked and dropped once the start has returned and its run is in the run log, so the
// only window it holds is the one where the loop does not know the outcome.
//
// A tick recovers that list before it plans anything (`recoverStarts`, which the tick runs inside its lock). An
// entry whose workflow has a run line at or after the entry's time settled itself and is dropped. An entry with no
// such line whose run waits on a person is under way, so it is dropped too. Any other entry is recorded as a failed run, because the loop cannot prove the run it began ever ran, and a failed run is
// never started again on the loop's own word: the next tick asks a person first. So an occurrence the loop began is
// never started twice and is never lost, which is what the TLA+ model's NoDoubleRun and NoneLost say
// (docs/master/B15-programs/models/loop/Loop.tla, LoopExact.cfg; LoopNoJournal.cfg is the same model with no journal, and it
// violates NoneLost).
//
// The occurrences already settled are the run log itself, `.naive/workflow-runs.jsonl`, which is hash-chained and
// durable, so the journal does not keep a second copy of them.
//
// Not built: a run that outlives the loop's own process and records itself after the recovery has written its failed
// line leaves two lines for one occurrence; the later line is the one the occurrence reads
// (`occurrenceState` in packages/naive/src/engine/kinds/loop-occurrence.ts).

import { Duration, Effect } from "effect";
import { VentureFs, readJson } from "../core/effect/fs.ts";
import type { NaiveError } from "../core/effect/errors.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { readRuns, recordRun, type WorkflowRun } from "./due.ts";
import { openProgramRuns } from "./program/open-runs.ts";

/** Where the watch keeps its position and the starts it has not settled. */
export const JOURNAL = ".naive/loop-watch.json";
/** The run log's `by` for a line the recovery wrote: the loop began the start and could not prove it ran. */
export const RECOVERED_BY = "loop (restarted)";

/** One start the tick began and has not settled. */
export interface StartedEntry {
  /** `<function>/<workflow>`. */
  readonly workflow: string;
  /** The record the run is for, in a program that runs once for each record of a type. */
  readonly subject?: string;
  /** The occurrence's question, as `askId` in loop.ts names it. */
  readonly occurrence: string;
  /** When the tick wrote this entry, before it asked the harness. */
  readonly at: string;
  /** The role the start runs as. */
  readonly role: string;
}
/** The journal as it sits on disk. */
export interface WatchJournal {
  readonly every_ms: number | null;
  readonly last_tick: string | null;
  readonly next_tick: string | null;
  readonly started: readonly StartedEntry[];
}
/** A start the recovery settled: `recorded` is whether it wrote the failed run line itself. */
export type Recovered = StartedEntry & { readonly recorded: boolean; readonly why: string };

/** A journal with nothing in it: no position, no start in flight. */
export const EMPTY: WatchJournal = { every_ms: null, last_tick: null, next_tick: null, started: [] };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const entry = (v: unknown): StartedEntry | null => {
  if (!isObject(v)) return null;
  const workflow = text(v.workflow), occurrence = text(v.occurrence), at = text(v.at);
  const subject = text(v.subject);
  return workflow && occurrence && at ? { workflow, ...(subject ? { subject } : {}), occurrence, at, role: text(v.role) ?? "" } : null;
};

/** The journal as read, with anything it cannot read left out: a journal nobody can parse is an empty one. */
export function journalOf(raw: unknown): WatchJournal {
  if (!isObject(raw)) return EMPTY;
  const started = Array.isArray(raw.started) ? raw.started.map(entry).filter((e): e is StartedEntry => e !== null) : [];
  return {
    every_ms: typeof raw.every_ms === "number" && raw.every_ms >= 0 ? raw.every_ms : null,
    last_tick: text(raw.last_tick),
    next_tick: text(raw.next_tick),
    started,
  };
}

/**
 * How long a watch waits before its first tick: what is left of the interval the journal's `next_tick` names, never
 * longer than the interval itself, and none when the journal says nothing or the next tick is already due. Pure.
 */
export function dueIn(j: WatchJournal, every: Duration.Duration, now: string): Duration.Duration {
  const next = j.next_tick === null ? NaN : Date.parse(j.next_tick), at = Date.parse(now);
  if (Number.isNaN(next) || Number.isNaN(at) || next <= at) return Duration.zero;
  return Duration.min(Duration.millis(next - at), every);
}

/** The venture's journal. A missing or unreadable file is an empty journal. */
export const readJournal = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<WatchJournal, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const file = ventureFile(dir, JOURNAL);
  if (!(yield* fs.exists(file))) return EMPTY;
  return journalOf(yield* readJson(file).pipe(Effect.catchTag("ParseError", () => Effect.succeed(null))));
});

/** Writes the journal whole. */
export const writeJournal = Effect.fnUntraced(function* (dir: string, j: WatchJournal): Effect.fn.Return<WatchJournal, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  yield* fs.writeText(ventureFile(dir, JOURNAL), JSON.stringify(j, null, 2) + "\n");
  return j;
});

/** Writes down a start before the harness is asked, so a process that stops mid-start leaves it behind. */
export const beginStart = Effect.fnUntraced(function* (dir: string, e: StartedEntry): Effect.fn.Return<WatchJournal, NaiveError, "kernel/Files"> {
  const j = yield* readJournal(dir);
  return yield* writeJournal(dir, { ...j, started: [...j.started.filter((x) => x.occurrence !== e.occurrence), e] });
});

/** Drops a start once it has returned and its run is recorded, or is open on a person (exit 4). */
export const endStart = Effect.fnUntraced(function* (dir: string, occurrence: string): Effect.fn.Return<WatchJournal, NaiveError, "kernel/Files"> {
  const j = yield* readJournal(dir);
  return yield* writeJournal(dir, { ...j, started: j.started.filter((x) => x.occurrence !== occurrence) });
});

/** Writes the position after a tick: when it ran, and when the next one is due. */
export const noteTick = Effect.fnUntraced(function* (dir: string, at: string, every: Duration.Duration): Effect.fn.Return<WatchJournal, NaiveError, "kernel/Files"> {
  const j = yield* readJournal(dir);
  const ms = Duration.toMillis(every);
  return yield* writeJournal(dir, { ...j, every_ms: ms, last_tick: at, next_tick: new Date(Date.parse(at) + ms).toISOString() });
});

/** Whether a run line is of the occurrence a start was for: the same program, and the same record or, like it, none. Pure. */
const isOf = (e: Pick<StartedEntry, "workflow" | "subject">) => (r: Pick<WorkflowRun, "workflow" | "for">): boolean => r.workflow === e.workflow && (r.for ?? null) === (e.subject ?? null);

/** How many lines the run log holds for what a start is for. A tick counts them before a start and reads them again after it. */
export const linesFor = Effect.fnUntraced(function* (dir: string, e: Pick<StartedEntry, "workflow" | "subject">): Effect.fn.Return<number, NaiveError, "kernel/Files"> {
  return (yield* readRuns(dir)).filter(isOf(e)).length;
});

/** The person a start's run waits on, as its open run says, or null when no run of it is open on a person. */
export const waitFor = Effect.fnUntraced(function* (dir: string, e: Pick<StartedEntry, "workflow" | "subject">): Effect.fn.Return<string | null, NaiveError, "kernel/Files"> {
  const open = yield* openProgramRuns(dir);
  return open.find((r) => r.wait && r.process === e.workflow.split("/")[1] && r.subject === (e.subject ?? null))?.wait?.wait ?? null;
});

/**
 * Settles every start the journal still holds, before a tick plans anything. A start whose workflow has a run line at
 * or after it, for the same subject, settled itself, and one whose run waits on a person is under way; one with neither is recorded as a failed run at `now`. The list is emptied either way,
 * so nothing in it is ever started again. A workflow the venture no longer lists cannot be recorded, so its entry is
 * dropped with that reason.
 */
export const recoverStarts = Effect.fnUntraced(function* (dir: string, now: string): Effect.fn.Return<Recovered[], NaiveError, "kernel/Files"> {
  const j = yield* readJournal(dir);
  if (!j.started.length) return [];
  const runs = yield* readRuns(dir);
  const out: Recovered[] = [];
  for (const e of j.started) {
    const settled = runs.filter(isOf(e)).some((r) => Date.parse(r.at) >= Date.parse(e.at));
    if (settled) { out.push({ ...e, recorded: false, why: `Its run was recorded, so ${e.occurrence} is settled and the entry is dropped.` }); continue; }
    const waits = yield* waitFor(dir, e);
    if (waits) { out.push({ ...e, recorded: false, why: `Its run waits on a person at ${waits}, so it is under way and the entry is dropped.` }); continue; }
    const line = yield* recordRun(dir, { workflow: e.workflow, ...(e.subject === undefined ? {} : { for: e.subject }), at: now, outcome: "failed", by: RECOVERED_BY }).pipe(
      Effect.catchTag("Refused", () => Effect.succeed(null)),
    );
    out.push(line === null
      ? { ...e, recorded: false, why: `${e.workflow} is not a workflow this venture lists, so ${e.occurrence} is dropped with nothing recorded.` }
      : { ...e, recorded: true, why: `The loop began ${e.occurrence} on ${e.at} and stopped before its run was recorded, so it is recorded failed and a person is asked before it starts again.` });
  }
  yield* writeJournal(dir, { ...j, started: [] });
  return out;
});
