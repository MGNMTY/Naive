// The one way code outside the router writes a venture's record (the direct-writes design of 2026-11-27, shape A).
//
// The router is the door where a write meets the gate. Code in the engine and the function modules may not import
// the router, because a unit imports only the units before it, so that code wrote files itself: some with a
// provenance line added by hand, some with none, and none checked against a schema. writeRecord is what such code
// calls instead. It does three things and nothing else:
//
//   1. checks the value against the schema of the record type its path belongs to, and writes nothing when it fails;
//   2. writes the file where the venture's layout puts that logical path, whole and in one step;
//   3. appends the provenance line, which stores the bytes so an as-of read can return them.
//
// It refuses to write a record type that is worked out when it is read (../records/computed-on-read.ts, EE-639): its
// value follows from other records, so a stored copy would be the same fact in two places. Nothing is written or logged.
//
// A caller that read the record first and decided from it passes `base`, the blob sha of the bytes it read (null for
// a record it believes is new). The write then holds the record's own lock (.naive/locks/), reads the bytes on disk,
// and goes ahead only when they are still the ones the caller read, the connector contract's compare on write
// (checkWriteEffect); otherwise it fails with VersionConflict and writes nothing. The record lock is taken before the
// timeline lock that the provenance line takes, never inside it. `companions` are files written under the same lock
// and after the same compare, before the record, each with its own provenance line: a decision's merge writes its
// targets that way, so a stale merge writes none of them. A companion that names its own base (the blob sha of the
// bytes its caller read, null for a file it believes is new) is compared the same way under its own record lock, so
// two decisions whose merges write one shared target cannot write each other's fields away: the later one fails with
// VersionConflict and writes nothing. Every lock a write holds is taken in the order of its logical path, so two
// writes that hold the same locks cannot wait on each other. The router takes the same record lock for a write it
// compares (withRecordLockEffect), so a door here and a write through the router exclude each other.
//
// changeRecordEffect is that write for a command that reads a record, changes part of it and writes it whole: it hands
// the command its base and, when the record moved, runs it again from the record as it is now.
//
// It does not run the gate, the one-writer rule or agent reach. Those are the router's, and a module that needs
// them moves its write to packages/naive/src/router/orchestration/. packages/naive/src/platform/check-direct-writes.ts
// fails when code outside the router writes a file any other way and is not on its list.

import { createHash } from "node:crypto";
import { Effect } from "effect";
import { Refused, SchemaInvalid, VersionConflict, type IoError, type NotFound, type ParseError } from "../core/effect/errors.ts";
import { replaceFile, VentureFs, readJson } from "../core/effect/fs.ts";
import { runSync } from "../core/effect/run.ts";
import { actingAgent, agentFromEnv, lockFile, recordEffect, type Entry, type EntryAgent, type RecordInput } from "../core/provenance.ts";
import { blobSha, checkWriteEffect } from "./connectors/contract.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { computedAt, refusalOf } from "../records/computed-on-read.ts";
import { globRegExp, readDataModel, schemaNameOf, venturePaths } from "../records/index.ts";
import { validateValue } from "../records/validate.ts";

/**
 * What a caller says about the write: who made it, what kind of act it was, and anything else a provenance line keeps
 * (route, note, decision, derived_from, statement, source, override). The writer supplies the entity and the bytes.
 */
export type WriteInput = Omit<RecordInput, "entity" | "content" | "sha256" | "activity" | "agent"> & {
  /** Who is writing. Required: a line with no author is the hole this module closes. */
  agent: EntryAgent;
  /** The provenance activity, "write" when left out. A caller names what it did: write or create. */
  activity?: string;
  /**
   * The blob sha of the record's bytes the caller read (`blobSha`), or null for a record it believes does not exist.
   * Given, the write holds the record's lock and fails with VersionConflict, writing nothing, when the record moved.
   */
  base?: string | null;
  /** Files written under the record's lock, after the compare and before the record, unvalidated, each with its own line. */
  companions?: readonly Companion[];
};

/**
 * A file written beside a record under its lock: its logical path, its text, and what its provenance line says. With
 * `base`, the blob sha of the bytes the caller read (null for a file it believes is new), it is compared under its own
 * record lock too, and a companion that moved fails the whole write with VersionConflict before anything is written.
 */
export type Companion = { logical: string; text: string; input: Omit<WriteInput, "base" | "companions">; base?: string | null; remove?: boolean };

/** The lock one record's compare-and-write holds, under .naive/ where no route serves it. */
const recordLock = (dir: string, logical: string): string => ventureFile(dir, `.naive/locks/${createHash("sha256").update(logical).digest("hex").slice(0, 16)}.lock`);

/** Runs `use` holding the record lock of each logical path, taken in sorted order, each once. */
const withRecordLocksEffect = <A, E, R>(dir: string, logicals: readonly string[], use: Effect.Effect<A, E, R>): Effect.Effect<A, E | IoError, R | "kernel/Files"> =>
  [...new Set(logicals)].sort().reduceRight<Effect.Effect<A, E | IoError, R | "kernel/Files">>((inner, logical) => Effect.scoped(Effect.andThen(lockFile(recordLock(dir, logical)), inner)), use);

/**
 * Runs `use` holding one record's lock, the lock writeRecordEffect holds for a write that names a base. The router
 * holds it around a write it compares, so that write and a door's write through writeRecordEffect never interleave.
 */
export const withRecordLockEffect = <A, E, R>(dir: string, logical: string, use: Effect.Effect<A, E, R>): Effect.Effect<A, E | IoError, R | "kernel/Files"> =>
  withRecordLocksEffect(dir, [logical], use);

/** The version of the file at a logical path, the blob sha a write names as its base, or null when there is none. */
const versionAt = Effect.fnUntraced(function* (dir: string, logical: string): Effect.fn.Return<string | null, IoError | NotFound, "kernel/Files"> {
  const fs = yield* VentureFs;
  const st = yield* fs.stat(ventureFile(dir, logical));
  return st && !st.isDirectory ? blobSha(yield* fs.readBytes(ventureFile(dir, logical))) : null;
});

/** Fails with VersionConflict when the file at `logical` no longer holds the bytes whose blob sha is `base`. */
const compareEffect = Effect.fnUntraced(function* (dir: string, logical: string, text: string, base: string | null): Effect.fn.Return<void, VersionConflict | Refused | IoError | NotFound, "kernel/Files"> {
  yield* checkWriteEffect(logical, yield* versionAt(dir, logical), null, text, { base });
});

/**
 * Who this process says is writing, for a caller with no better answer: the acting agent when the environment names
 * one, else a person, named by `by` when the caller knows the name. It is what the environment says, not a signed identity.
 */
export function writerFromEnv(via: string, by?: string): EntryAgent {
  return actingAgent(by) ? agentFromEnv("agent", via) : agentFromEnv("person", via, by ? { id: by } : {});
}

/**
 * The author of a record a program made: a template init copies, a document rendered from records, a computed day of
 * activity, a score. It is an agent named for the program, or the acting agent when the environment names one, and
 * never a person: a line by a person says a person confirmed the record, and nobody has.
 */
export function programWriter(id: string, via = "cli"): EntryAgent {
  return actingAgent() ? agentFromEnv("agent", via) : agentFromEnv("agent", via, { id });
}

/**
 * The record type a logical path belongs to, with the schema that governs it, or null when no record type claims it.
 * When two types' patterns match (operations/activity/*.json and operations/activity/_summary.json), the pattern
 * with the most literal characters wins, so a named file is never judged by the schema of the folder around it.
 */
export function recordTypeAt(logical: string): { id: string; schema: string | null } | null {
  let best: { id: string; schema: string | null; literal: number } | null = null;
  for (const r of readDataModel().records) {
    if (r.level !== "venture") continue;
    for (const p of venturePaths(r)) {
      if (!globRegExp(p).test(logical)) continue;
      const literal = p.replace(/\*/g, "").length;
      if (!best || literal > best.literal) best = { id: r.id, schema: r.schema ? schemaNameOf(r.schema) : null, literal };
    }
  }
  return best ? { id: best.id, schema: best.schema } : null;
}

/** How many times a change is judged again when its record moved under it, before it fails with VersionConflict. */
const CHANGE_TRIES = 5;

/**
 * Runs a change that reads a record, decides from it and writes part of it back. `change` is handed the version read
 * just before it and passes it to its write as `base`. A record that moved in between fails the write, and the whole
 * change runs again from the record as it is now, so nothing that landed meanwhile is written away and a move the
 * record no longer allows is refused. The version is read before the record, so a write between the two reads fails
 * the compare too. A change that also does something outside the record does that before or after this, never inside.
 */
export const changeRecordEffect = Effect.fnUntraced(function* <A, E, R>(dir: string, logical: string, change: (base: string | null) => Effect.Effect<A, E, R>): Effect.fn.Return<A, E | IoError | NotFound, R | "kernel/Files"> {
  for (let left = CHANGE_TRIES; ; left--) {
    const done = yield* Effect.result(Effect.flatMap(versionAt(dir, logical), change));
    if (done._tag === "Success") return done.success;
    if (!(done.failure instanceof VersionConflict) || left <= 1) return yield* Effect.fail(done.failure);
  }
});

/**
 * A record's next value worked out from the one stored now (null when there is none). It may run more than once, so it
 * only returns the value, or throws the reason there is none.
 */
export type Change = (stored: unknown) => unknown;

type WriteError = Refused | SchemaInvalid | IoError | NotFound | ParseError;

const writeEffect = Effect.fnUntraced(function* (dir: string, logical: string, value: unknown, input: WriteInput): Effect.fn.Return<Entry, WriteError | VersionConflict, "kernel/Files"> {
  const computed = computedAt(logical);
  if (computed) return yield* new Refused({ rule: "computed-on-read", message: refusalOf(computed, logical) });
  if (typeof value === "function") return yield* changeRecordEffect(dir, logical, (base) => Effect.gen(function* () {
    const stored = base === null ? null : yield* readJson(ventureFile(dir, logical));
    const next = yield* Effect.try({ try: () => (value as Change)(stored), catch: (e) => e as Refused });
    return yield* writeEffect(dir, logical, next, { ...input, base });
  }));
  const fs = yield* VentureFs;
  const text = typeof value === "string" ? value : `${JSON.stringify(value, null, 2)}\n`;
  const type = typeof value === "string" ? null : recordTypeAt(logical);
  if (type?.schema) {
    const r = validateValue(type.schema, value);
    if (r.status !== 0) {
      const errors = (r.stdout || r.stderr).trim().split("\n").filter(Boolean);
      return yield* Effect.fail(new SchemaInvalid({ schema: type.schema, errors }));
    }
  }
  const { activity = "write", base, companions = [], ...rest } = input;
  const file = ventureFile(dir, logical);
  const write = Effect.gen(function* () {
    if (base !== undefined) yield* compareEffect(dir, logical, text, base);
    for (const c of companions) if (c.base !== undefined) yield* compareEffect(dir, c.logical, c.text, c.base);
    for (const c of companions) {
      const { activity: did = "write", ...said } = c.input;
      const at = ventureFile(dir, c.logical);
      if (c.remove) yield* fs.remove(at);
      else yield* replaceFile(at, (tmp) => fs.writeText(tmp, c.text));
      yield* recordEffect(dir, { entity: c.logical, activity: did, content: c.remove ? "" : c.text, ...said });
    }
    yield* replaceFile(file, (tmp) => fs.writeText(tmp, text));
    return yield* recordEffect(dir, { entity: logical, activity, content: text, ...rest });
  });
  if (base === undefined && !companions.length) return yield* write;
  return yield* withRecordLocksEffect(dir, [logical, ...companions.filter((c) => c.base !== undefined).map((c) => c.logical)], write);
});

/**
 * Writes one record, or one file a record names, and logs it. `value` is the record itself (written as JSON with a
 * trailing newline, the way every Naive record is written) or the text of a file that is not JSON. A value that does
 * not match its record type's schema fails with SchemaInvalid and nothing is written or logged.
 * An address of a record type that is worked out when it is read is refused with Refused (rule computed-on-read).
 * A value given as a function (Change) is worked out from the record as it is stored, and again when another write lands
 * in between (changeRecordEffect), so a caller that changes part of a record keeps what others changed in the rest.
 * A value that is not a function, written with no base, compares nothing, so it never fails with VersionConflict.
 */
export const writeRecordEffect = writeEffect as {
  (..._: [string, string, unknown, WriteInput & { base?: undefined }]): Effect.Effect<Entry, WriteError, "kernel/Files">;
  (..._: Parameters<typeof writeEffect>): Effect.Effect<Entry, WriteError | VersionConflict, "kernel/Files">;
};

/** writeRecordEffect, run now. Throws what the Effect fails with. */
export const writeRecord = (dir: string, logical: string, value: unknown, input: WriteInput): Entry => runSync(writeRecordEffect(dir, logical, value, input));
