// How a scored recipe lands, so that a process killed halfway leaves nothing half done.
//
// A landing is four writes: the recipe (live, or held as a draft), its provenance line, the experiment line that spends
// the plan's budget, and the removal of the draft it replaces. A kill between two of them once left a live recipe whose
// check the log never counted, so the plan could be spent again. The whole landing is therefore written down first, in
// .naive/recipes/<key>.landing.json, and that file is removed last. While it is there the landing is unfinished, and
// the next call on the pattern finishes it before it reads the log (finishLanding). Each step can be done again:
// a line already written is found and reused, and a file is written with the same bytes.
//
// A process killed before the landing is written down landed nothing and told nobody a score, so nothing is spent.
import { createHash } from "node:crypto";
import { Effect, Schedule, type Scope } from "effect";
import { IoError, ParseError, Refused, SchemaInvalid, type NaiveError } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { chainLine } from "../core/run-chain.ts";
import { currentSigned } from "../core/identity.ts";
import type { SignedAct } from "../core/signing.ts";
import { appendLine } from "../platform/graph/timeline.ts";
import { entriesEffect, lockFile, recordEffect, type Entry, type EntryAgent, type RecordInput } from "../core/provenance.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { validateValue } from "../records/validate.ts";
import { draftFile, sidecarOf } from "../engine/gate-drafts.ts";
import { heldDraft } from "./gate-hooks.ts";
import type { Verdict } from "./gate-hooks.ts";
import type { Experiment } from "../records/types/records.d.ts";

/** An experiment line before the log chains it. */
export type Unchained = Omit<Experiment, "prev" | "hash">;
/** Everything a landing needs to be done, or finished by another process. */
export type Landing = {
  readonly route: string;
  readonly line: Unchained;
  readonly source: string;
  /** The gate's verdict that holds the source as a draft, or null when it goes live. */
  readonly held: Verdict | null;
  readonly activity: "write" | "draft" | "accept";
  readonly agent: EntryAgent;
  readonly derived_from: readonly string[];
  readonly note: string;
  /** The act the call was signed with, so a line written by whoever finishes the landing still carries it. */
  readonly signed: SignedAct | null;
};

const sha = (s: string | Buffer): string => createHash("sha256").update(s).digest("hex");
export const liveFile = (pattern: string) => `${pattern}.recipe.ts`;
export const logFile = (pattern: string) => `${pattern}.experiments.jsonl`;
const stateFile = (dir: string, pattern: string, ext: string) => ventureFile(dir, `.naive/recipes/${sha(pattern).slice(0, 16)}.${ext}`);
const landingFile = (dir: string, pattern: string) => stateFile(dir, pattern, "landing.json");
/** Who writes the experiment log: the router's own code, never a caller. */
export const EVALUATOR = Object.freeze({ kind: "agent", id: "evaluator", via: "router" });

/** How long a call waits for another on the same pattern: every 50 ms, up to ten minutes, as scoring can take minutes. */
const UNTIL_FREE = Schedule.spaced("50 millis").pipe(Schedule.upTo({ duration: "10 minutes" }));

/** The pattern's lock, tried once. A lock whose process died is taken over by exactly one waiter (stealDeadLockEffect). */
export const tryPattern = (dir: string, pattern: string): Effect.Effect<string, IoError, "kernel/Files" | Scope.Scope> => lockFile(stateFile(dir, pattern, "lock"), 0);

/** The pattern's lock, waited for without stopping the process, so two calls inside one process both finish. */
export const holdPattern = (dir: string, pattern: string): Effect.Effect<string, NaiveError, "kernel/Files" | Scope.Scope> => tryPattern(dir, pattern).pipe(
  Effect.retry({ schedule: UNTIL_FREE, while: (e) => e.op === "lock" }),
  Effect.mapError((e): NaiveError => (e.op === "lock" ? new Refused({ rule: "recipe-lock", message: `another write to recipes/${pattern} holds its lock` }) : e)));

/** Logs one provenance line. A landing being finished may have logged it already, and then that line is the answer. */
const recordOnce = Effect.fnUntraced(function* (dir: string, input: RecordInput, resumed: boolean): Effect.fn.Return<Entry, NaiveError, "kernel/Files"> {
  const done = resumed ? (yield* entriesEffect(dir)).findLast((e) => e.entity === input.entity && e.activity === input.activity && e.note === input.note) : undefined;
  return done ?? (yield* recordEffect(dir, input));
});

/** Appends one experiment line on the timeline, chained to the line before and checked against its schema first,
 *  and logs it in provenance as the evaluator's. The key is the line's id, so the same line is written once. */
export const appendExperiment = Effect.fnUntraced(function* (dir: string, pattern: string, route: string, line: Unchained, resumed = false): Effect.fn.Return<Experiment, NaiveError, "kernel/Files"> {
  const file = ventureFile(dir, logFile(pattern));
  const key = `${route}#${line.id}`;
  const check = validateValue("experiment.schema.json", chainLine("genesis", { ...line, seq: 1, timeline_key: key }));
  if (check.status !== 0) return yield* new SchemaInvalid({ schema: "experiment.schema.json", errors: [(check.stdout || check.stderr).trim()] });
  const written = yield* appendLine(dir, { journal: "experiments", name: pattern }, line, [], key).pipe(
    Effect.mapError((e): NaiveError => (e._tag === "ChainBroken" ? new IoError({ path: file, op: "append", cause: e.message }) : e)));
  const bytes = yield* (yield* VentureFs).readBytes(file);
  yield* recordOnce(dir, { entity: logFile(pattern), route, activity: "write", agent: { ...EVALUATOR }, sha256: sha(bytes), note: `experiment ${line.id}: ${line.verdict ?? line.result}` }, resumed);
  return written.line as unknown as Experiment;
});

/** Holds the source as a draft and answers the file it is in. A draft that lost its sidecar to a kill is written again. */
const holdDraft = Effect.fnUntraced(function* (dir: string, pattern: string, l: Landing, resumed: boolean): Effect.fn.Return<string, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const draft = draftFile(liveFile(pattern));
  if (resumed && !(yield* fs.exists(ventureFile(dir, sidecarOf(draft))))) yield* fs.remove(ventureFile(dir, draft));
  return yield* Effect.try({
    try: () => heldDraft(dir, { draft, file: liveFile(pattern), text: l.source, verdict: l.held, route: l.route, agent: l.agent, trial: undefined }).written,
    catch: (cause) => new IoError({ path: ventureFile(dir, draft), op: "write", cause }),
  }).pipe(
    // A draft that cannot be held lands nothing, so there is nothing for the next call to finish.
    Effect.tapError(() => fs.remove(landingFile(dir, pattern))));
});

/** Every step of a landing in order. The landing file goes last: until then the next call does this again. */
const carryOut = Effect.fnUntraced(function* (dir: string, pattern: string, l: Landing, resumed: boolean): Effect.fn.Return<Experiment, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const live = liveFile(pattern), draft = draftFile(live);
  const entity = l.held ? yield* holdDraft(dir, pattern, l, resumed) : live;
  if (!l.held) {
    yield* fs.writeText(ventureFile(dir, live), l.source);
    // A held draft of an earlier tip is no longer the tip, so it is not left for a person to accept.
    for (const f of [draft, sidecarOf(draft)]) yield* fs.remove(ventureFile(dir, f));
  }
  const landed = yield* recordOnce(dir, { entity, route: l.route, activity: l.activity, agent: l.agent, derived_from: [...l.derived_from], note: l.note, sha256: sha(l.source), content: l.source }, resumed);
  const line = yield* appendExperiment(dir, pattern, l.route, { ...l.line, provenance: landed.hash } as Unchained, resumed);
  yield* fs.remove(landingFile(dir, pattern));
  return line;
});

/** Lands a scored recipe and logs its line. The caller holds the pattern's lock. */
export const land = Effect.fnUntraced(function* (dir: string, pattern: string, landing: Omit<Landing, "signed">): Effect.fn.Return<Experiment, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  // The line's id in the note tells this landing's provenance line from an earlier one of the same recipe.
  const l: Landing = { ...landing, note: `${landing.note} (line ${landing.line.id})`, signed: currentSigned() };
  const file = landingFile(dir, pattern);
  // Written beside and renamed, so a kill leaves the whole landing or none of it.
  yield* fs.writeText(`${file}.new`, JSON.stringify(l));
  yield* fs.rename(`${file}.new`, file);
  return yield* carryOut(dir, pattern, l, false);
});

/** The landing a killed process left on the pattern, or null. */
export const leftLanding = Effect.fnUntraced(function* (dir: string, pattern: string): Effect.fn.Return<Landing | null, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const file = landingFile(dir, pattern);
  if (!(yield* fs.exists(file))) return null;
  const text = yield* fs.readText(file);
  return yield* Effect.try({ try: () => JSON.parse(text) as Landing, catch: (cause) => new ParseError({ path: file, cause }) });
});

/** Finishes that landing and answers its line. The caller holds the pattern's lock, and runs this under left.signed. */
export const finishLanding = (dir: string, pattern: string, left: Landing): Effect.Effect<Experiment, NaiveError, "kernel/Files"> => carryOut(dir, pattern, left, true);
