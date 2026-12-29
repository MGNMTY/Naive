// Where a run finds a business's records and leaves what it writes. The runner (./run.ts) asks a keeper for everything it
// reads, holds and writes, and for the run's own standing, so the same programs run on a folder and on a database.
//
// The keeper is the business's folder (./folder-keeper.ts) unless whoever starts the run provides another one, such as the
// one on Postgres (../../store/postgres/keeper.ts). Each keeper owes the runner the same: a write by an agent that a person
// must accept is held and never live, a person's yes is that person's own, and one claim is held by one process.

import { Context, type Effect, type Layer, Schema } from "effect";
import type { Scope } from "effect/Scope";
import type { NaiveError } from "../../core/effect/errors.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import type { OpenRun, RunStanding, RunWait } from "../../core/effect/durable.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import type { DecisionRecord } from "../../records/types/records.d.ts";
import type { RecordMissing } from "./import.ts";
import { folderKeeper } from "./folder-keeper.ts";
import type { WorkflowEngine } from "effect/workflow/WorkflowEngine";
import type { WorkflowRun } from "../due.ts";
import type { Version } from "./beside.ts";
import type { Rec } from "./program.ts";

/** What one write through the door came to: live, there already, held as a draft (by which name, and only because of what it was built on), or refused. `as` is the record as it was written, where that is another version than the task made, and `inForce` what stands while a rerun's version waits. */
export const Wrote = Schema.Struct({ ok: Schema.Boolean, as: Schema.optional(Schema.Struct({ id: Schema.String, value: Schema.Record(Schema.String, Schema.Unknown) })), there: Schema.optional(Schema.Boolean), held: Schema.optional(Schema.Boolean), draft: Schema.optional(Schema.String), waits: Schema.optional(Schema.Boolean), inForce: Schema.optional(Schema.Record(Schema.String, Schema.Unknown)), value: Schema.optional(Schema.Record(Schema.String, Schema.Unknown)), error: Schema.optional(Schema.String) });
export type Wrote = typeof Wrote.Type;

/** Who writes: the agent of a run's task, or the person whose answer the run took. */
export type Writer = { readonly run: string; readonly task: string; readonly actor: string; readonly person?: string; readonly base?: string | null; readonly corrects?: true; /** Set on a rerun's own write: a record a person stands behind stays in force, and this waits (./beside.ts). */ readonly beside?: true };

/** One record a task of a run wrote: at which place, for which task, who wrote it, and the hash of what it said then. */
export type Written = { readonly place: string; readonly id: string; readonly run: string; readonly task: string; readonly by: string; readonly person: boolean; readonly at: string; readonly hash: string };

/** The last thing one task wrote in one record that went live, the version of each record it was worked out from, and whether that task wrote the version that stands now. */
export type Rested = { readonly stands?: true; readonly place: string; readonly id: string; readonly task: string; readonly on: readonly { readonly place: string; readonly id: string; readonly read: string }[] };

/** What one answer of a model used, in the run and the step that asked for it. It holds no price and nothing that was said. */
export type Spent = {
  readonly run: string; readonly process: string; readonly step: string; readonly engine: "model"; readonly model: string;
} & ({
  readonly tokens_in: number; readonly tokens_out: number; readonly unanswered?: never;
  /** The provider counted no tokens, so Naive counted them itself. */ readonly estimate?: true;
  /** The provider's own name for the answer. */ readonly request?: string;
} | {
  /** The model may have worked on the request, but no answer came that can be read. What it used is unknown. */ readonly unanswered: true;
  readonly tokens_in?: never; readonly tokens_out?: never; readonly estimate?: never; readonly request?: never;
});
/** What was spent as it is kept: once for each answer, numbered from 1 within its step. */
export type CostEntry = Spent & { readonly attempt: number; readonly at: string };

type Does<A, R = never> = Effect.Effect<A, NaiveError, VentureServices | R>;

export type KeeperShape = {
  /** Every live record of a type. */
  readonly read: (_type: string) => Effect.Effect<readonly Rec[], NaiveError, "kernel/Files">;
  /** The records of a type that wait for a person, or with a run only those that run was the last to write. */
  readonly held: (_type: string, _run?: string) => Does<readonly Rec[]>;
  /** Whether the live record changed after its waiting draft was written. */
  readonly moved: (_type: string, _id: string) => Does<boolean>;
  /** The version a write of one record names as its base, or nothing where the store compares by what the write rests on. */
  readonly version: (_type: string, _id: string) => Does<string | null | undefined>;
  /** The names of the drafts of one record that a person's yes answers. */
  readonly answers: (_type: string, _id: string) => Does<readonly string[]>;
  /** Whether another writer keeps a rival beside this draft, for a person to pick from. */
  readonly rivalled: (_draft: string) => boolean;
  /** One write through the door. `from` names the versions and drafts it was worked out from, `answers` the drafts a person's yes takes. */
  readonly write: (_by: Writer, _type: string, _rec: Rec, _from: readonly string[], _answers: readonly string[]) => Effect.Effect<Wrote, never, VentureServices>;
  /** Clears the draft of a record that is live now, or takes it back for the task named in `withdrawn`. */
  readonly settle: (_type: string, _id: string, _by: string, _withdrawn?: { readonly run: string; readonly task: string }) => Does<void>;
  /** Whether a person's yes walks a record through each state on the way, one write for each. */
  readonly walks: boolean;
  /** Holds one record, so two writers of it take turns. */
  readonly hold: (_record: string) => Does<void, Scope>;
  /** Runs a hand-written rule, which asks for records by the files a folder keeps them in. It is refused by name when it asks for what is not kept here (./rule-files.ts). */
  readonly answer: <A>(_rule: Effect.Effect<A, NaiveError, "kernel/Files">) => Does<A>;
  /** What one raw source says. */
  readonly text: (_source: string) => Does<string>;
  /** What runs wrote at these places, the oldest first, or only what one run wrote. */
  readonly wrote: (_places: readonly string[], _run?: string) => Does<readonly Written[]>;
  /** What the records at these places rest on, for each of the named tasks that wrote in one, the oldest first. A draft that became the record counts for the task that drafted it. */
  readonly rests: (_places: readonly string[], _tasks: readonly string[]) => Does<readonly Rested[]>;
  /** The versions of one record, the oldest first, each with the drafts it came from before it, and what waits last. */
  readonly versions: (_place: string, _id: string) => Does<readonly Version[]>;
  /** The person of the business a typed name means, or why it means nobody who may answer. */
  readonly meant: (_said: string) => Does<{ readonly by: string } | { readonly why: string }>;
  /** Why this name is nobody in the business, or null. */
  readonly stranger: (_person: string) => Does<string | null>;
  /** Why this person may not say yes to this class of decision, or null. */
  readonly lacks: (_person: string, _right: string, _record: string) => Does<string | null>;
  /** A decision as it stands once this person has answered it, with who said so. */
  readonly signed: (_was: Rec["value"], _next: DecisionRecord, _person: string) => Does<{ readonly ok: true; readonly result: DecisionRecord } | { readonly ok: false; readonly error: string }>;
  /** Fails with what is missing when no record of the type is there, once it is asked for. */
  readonly need: (_type: Exclude<RecordHandle, never>, _by: { readonly element: string; readonly run: string }, _today: string) => Effect.Effect<void, NaiveError | RecordMissing, VentureServices>;
  /** Whether the record a run is for still gets runs, or null when there is no such record. */
  readonly subject: (_type: Pick<RecordHandle, "id">, _place: string, _id: string) => Does<{ readonly live: boolean } | null>;
  /** The open run of one name. */
  readonly runs: {
    /** Drives a run, and ends in the words of whoever asked when what keeps its records cannot be reached any more. */
    readonly within: <A, R>(_work: Effect.Effect<A, NaiveError, R>) => Effect.Effect<A, NaiveError, R>;
    /** Fails when the business may not start this process now. `fn` is the function it belongs to. */
    readonly may: (_key: string, _fn: string, _process: string) => Does<void>;
    /** Keeps the line a finished run leaves in the run log. */
    readonly ended: (_line: WorkflowRun) => Does<WorkflowRun>;
    /** Writes down what a model's answer used, before the run uses the answer. */
    readonly spent: (_what: Spent) => Does<void>;
    /** What the answers of a model used, the oldest first, in one run or in all of them. */
    readonly costs: (_run?: string) => Does<readonly CostEntry[]>;
    /** Whether the loop's schedule is kept here, which says for which records a process is due. */
    readonly scheduled: boolean;
    /** The engine that remembers one run's finished steps, by the run's id, or null for the one the business's folder names. It works on that run only, so the run's workflow is in a group of that name. */
    readonly engine: ((_run: string) => Layer.Layer<WorkflowEngine>) | null;
    readonly claim: (_name: string) => Does<void, Scope>;
    readonly standing: (_name: string) => Does<(RunStanding & { readonly version: string | null }) | null>;
    /** Opens the run, or answers with the one that is open. `places` are the ones it reads and writes, which its lines quote. `rerun` is kept in the same write as the opening, so no open rerun is ever taken for an ordinary run. */
    readonly open: (_name: string, _version: string, _places: readonly string[], _rerun?: unknown) => Does<string>;
    /** The line one finished run left in the run log, or null when no run of that id finished, or the one asking may not read it. */
    readonly ran: (_run: string) => Does<WorkflowRun | null>;
    readonly began: (_name: string) => Does<string>;
    readonly waits: (_name: string, _on: RunWait) => Does<void>;
    readonly answered: (_name: string, _answer: unknown) => Does<void>;
    readonly again: (_name: string, _again: unknown) => Does<void>;
    readonly close: (_name: string, _run: string) => Does<void>;
    /** The record that lets a run out of tries go on, because somebody wrote it by hand, or null. */
    readonly freed: (_on: RunWait) => Effect.Effect<string | null, never, "kernel/Files">;
    /** Whether what the run read has changed since it asked. */
    readonly news: (_on: RunWait) => Does<boolean>;
    /** Every open run, with what it waits on. */
    readonly list: () => Effect.Effect<readonly OpenRun[], never, "kernel/Files">;
  };
};

/** The keeper of the business a run names. */
export const Keeper = Context.Reference<(_business: string) => KeeperShape>("naive/Keeper", { defaultValue: () => folderKeeper });
