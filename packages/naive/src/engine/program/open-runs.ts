// The open runs of the programs, as any process may read them without driving one: the run's file says which process and
// subject it is for and what it waits on (../../core/effect/durable.ts). `due` reads them to call a run waiting, the loop
// to leave it alone, and the runner to close it. It loads no workflow engine.

import { Effect } from "effect";
import { claimRun, closeRunEffect, openRuns, type RunWait, stepBegan } from "../../core/effect/durable.ts";
import { VentureFs } from "../../core/effect/fs.ts";
import { entriesEffect } from "../../core/provenance.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { now } from "../../platform/clock.ts";
import { resolve as resolveRoute } from "../../records/routes/routes.ts";
import { versionOf } from "../../store/records.ts";
import { lastByProgram } from "../gate-program.ts";
import { unpinRunSchemaVersion } from "./door-migration.ts";
import type { ProgramFact } from "./facts.ts";
import type { Asked, Rec } from "./program.ts";
import { readType, subjectAt, typeAt } from "./records.ts";
import { ownersOf } from "./subject.ts";

/** The kind of durable work a program's run is. */
export const PROGRAMS = "programs";

/** The name a business's open run of one process and subject is held by. The subject is empty for a run with none. Pure. */
export const nameOf = (process: string, subject: string): string => `${process}#${subject}`;

/**
 * What a run that is out of tries saw of the records its stuck activity writes: the version of each, by place and id, of
 * its own subject's only. A person may write by hand what the run could not, and this is how the run finds out.
 */
export type Saw = { readonly subject?: { readonly type: string; readonly id: string }; readonly places: Readonly<Record<string, Readonly<Record<string, string>>>>; /** What was asked of the places not read whole, so whoever looks again asks the same. */ readonly asked?: Asked };

/** What was asked, as what a run saw carries it: left out when it read every place whole. Pure. */
const askedAgain = (asked: Asked | undefined): { readonly asked?: Asked } => (asked && Object.keys(asked).length ? { asked } : {});

/** What a run sees of these places, from the records it just read. Pure. */
export const sawOf = (places: readonly string[], records: ReadonlyMap<string, readonly Rec[]>, subject?: Saw["subject"], asked?: Asked): Saw => ({
  ...(subject ? { subject } : {}), ...askedAgain(asked),
  places: Object.fromEntries(places.map((place) => [place, Object.fromEntries((records.get(place) ?? [])
    .filter((r) => !subject || ownersOf({ id: subject.type }, typeAt(place), r).has(subject.id)).map((r) => [r.id, versionOf(r.value)]))])),
});

/** What a run that asks a person had read when it asked: the places, whose run it is, and one digest over every record there that is its subject's or nobody's. */
export type Seen = { readonly subject?: { readonly type: string; readonly id: string }; readonly places: readonly string[]; readonly asked?: Asked; readonly digest: string };

/** What a run has read, from the records it just read. Another subject's records are left out, so one subject's news wakes no other. Pure. */
export const seenOf = (records: ReadonlyMap<string, readonly Rec[]>, subject?: Seen["subject"], asked?: Asked): Seen => ({
  ...(subject ? { subject } : {}), ...askedAgain(asked), places: [...records.keys()],
  digest: versionOf([...records].flatMap(([place, rs]) => rs.filter((r) => {
    const owners = subject ? ownersOf({ id: subject.type }, typeAt(place), r) : new Set<string>();
    return !owners.size || owners.has(subject!.id);
  }).map((r) => `${place}/${r.id}@${versionOf(r.value)}`)).toSorted()),
});

/**
 * Whether what a run may read has changed since it asked a person. It reads the records and not the log, because a
 * decision made at the decision door is logged under another name and an edit that moves no status is no trigger. A
 * record that cannot be read says nothing.
 */
export const newsSince = Effect.fnUntraced(function* (dir: string, waits: RunWait): Effect.fn.Return<boolean, never, "kernel/Files"> {
  const saw = waits.saw as Seen | undefined;
  if (!saw || !waits.wait.startsWith("confirm/")) return false;
  return yield* Effect.forEach(saw.places, (p) => Effect.map(readType(dir, p, saw.asked?.[p]), (rs) => [p, rs] as const)).pipe(
    Effect.map((all) => seenOf(new Map(all), saw.subject).digest !== saw.digest), Effect.orElseSucceed(() => false));
});

/** The files a record may be kept in. Pure. */
const filesOf = (place: string, id: string): readonly string[] => { try { return (resolveRoute(place).r?.files ?? []).map((f) => f.replace("*", id)); } catch { return []; } };

/**
 * The record that lets a run out of tries go on without a person's "retry", or null: one its stuck activity writes, which
 * somebody wrote or changed since. A write by a program's run never counts, so two runs cannot keep waking each other,
 * and a run tries again at most once for each thing a person does. A record that cannot be read frees nothing.
 */
export const freedBy = Effect.fnUntraced(function* (dir: string, waits: RunWait): Effect.fn.Return<string | null, never, "kernel/Files"> {
  const saw = (waits.lines as readonly { readonly wait?: string; readonly saw?: Saw }[]).findLast((l) => l.wait === waits.wait)?.saw;
  if (!saw) return null;
  return yield* Effect.gen(function* () {
    const fs = yield* VentureFs, places = Object.keys(saw.places);
    const records = new Map(yield* Effect.forEach(places, (p) => Effect.map(readType(dir, p, saw.asked?.[p]), (rs) => [p, rs] as const)));
    const changed = Object.entries(sawOf(places, records, saw.subject).places).flatMap(([p, now]) => Object.entries(now).filter(([id, v]) => saw.places[p]?.[id] !== v).map(([id]) => [p, id] as const));
    if (!changed.length) return null;
    const lines = yield* entriesEffect(dir);
    for (const [place, id] of changed) {
      const kept = yield* Effect.filter(filesOf(place, id), (f) => fs.exists(ventureFile(dir, f)));
      const own = yield* Effect.forEach(kept, (f) => Effect.map(fs.readText(ventureFile(dir, f)), (text) => lastByProgram(f, text, lines)));
      if (!own.some(Boolean)) return `${place}/${id}`;
    }
    return null;
  }).pipe(Effect.orElseSucceed(() => null));
});

/**
 * One open run of a whole process: its process, the subject it is for or null, its id, and the person's question it waits on since when, if it waits.
 * `freed` names the record that lets it go on without an answer (`freedBy`), and `moved` says its question is older than the records (`newsSince`).
 */
export type OpenProgramRun = { readonly process: string; readonly subject: string | null; readonly run: string; readonly wait: { readonly wait: string; readonly since: string; readonly freed: string | null; readonly moved: boolean } | null };

/** Every open run of a business's programs. A call for one task (`<process>/<task>#<about>`) is no run of its process, so it is left out. */
export const openProgramRuns = Effect.fnUntraced(function* (dir: string) {
  const out: OpenProgramRun[] = [];
  for (const r of yield* openRuns(dir, PROGRAMS)) {
    const cut = r.name.indexOf("#"), process = r.name.slice(0, cut);
    if (cut < 0 || process.includes("/")) continue;
    out.push({ process, subject: r.name.slice(cut + 1) || null, run: r.id, wait: r.waits ? { wait: r.waits.wait, since: r.waits.since, freed: yield* freedBy(dir, r.waits), moved: yield* newsSince(dir, r.waits) } : null });
  }
  return out;
});

/** What a person who just changed a record can carry on: one line for each run whose question that change moved, with the command that goes on. */
export const goesOnLines = Effect.fnUntraced(function* (dir: string) {
  return (yield* openProgramRuns(dir)).filter((r) => r.wait?.moved)
    .map((r) => `${r.process}${r.subject === null ? "" : `, for ${r.subject},`} waited on a question this changed. Carry it on: naive process ${r.process}${r.subject === null ? "" : ` --for ${r.subject}`}`);
});

/** When an open run began, by the business clock: the first call writes it on the run's file, and every later one reads it there. */
export const beganAt = (dir: string, name: string) => stepBegan(dir, PROGRAMS, name, "run", now().toISOString());

/**
 * Closes one open run: its pin, its file and its store. The pin goes first, so a process that dies between the two
 * leaves an open run, which the next request finishes, and never a pin no run will drop. Hold the run's claim.
 */
export const dropRun = Effect.fnUntraced(function* (dir: string, name: string, run: string) {
  yield* unpinRunSchemaVersion(dir, run);
  yield* closeRunEffect(dir, PROGRAMS, name);
});

/** A run closed because the record it was for has ended or is gone: its program, that record, the run and when it began. */
export type EndedRun = { readonly program: Pick<ProgramFact, "key" | "function">; readonly subject: string; readonly run: string; readonly started: string };

/**
 * Closes every run that waits for a subject that has ended, so its question is asked of nobody. A run another process
 * holds is left to that process, which finds the same thing when it next looks.
 */
export const closeEnded = Effect.fnUntraced(function* (dir: string, programs: readonly ProgramFact[]) {
  const out: EndedRun[] = [];
  for (const { process, subject, run } of yield* openProgramRuns(dir)) {
    const p = programs.find((x) => x.process === process);
    if (!p?.subject || subject === null || p.subject.evenEnded) continue;
    const { place } = p.subject, name = nameOf(process, subject);
    // A subject that cannot be read has not been seen to end, so its run stays open, and due names the broken record.
    const at = yield* subjectAt({ id: typeAt(place) }, place, dir, subject).pipe(Effect.catchTag("SchemaInvalid", () => Effect.succeed({ live: true })));
    if (at?.live) continue;
    yield* Effect.gen(function* () {
      yield* claimRun(dir, PROGRAMS, name);
      const started = yield* beganAt(dir, name);
      yield* dropRun(dir, name, run);
      out.push({ program: p, subject, run, started });
    }).pipe(Effect.scoped, Effect.catchTag("Refused", () => Effect.void));
  }
  return out;
});
