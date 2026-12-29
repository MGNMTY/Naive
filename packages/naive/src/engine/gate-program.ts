// The one write past a decision class (EE-531; docs/master/B12-authority-and-threat-model/program-drafts.md). A record type with a
// decision class drafts every write that is not a person's, so a program's next task never saw what its last one wrote.
// Naive's own code may keep working on such a record live while it is only proposed. The router asks this module, and
// only for a write that a program's run made (packages/naive/src/core/effect/program-run.ts) and that nothing but the
// type's class holds. It answers why the write is still held, or null when it goes live.
//
//   heldFromProgram({ file, judged, after, proposed, lines, waiting })   the rule, pure
//   programHeldEffect(dir, file, { judged, after, proposed })            the rule over the venture's own files and log
//
// What "a person has acted on it" means here: anything the store holds that a program's runs did not do alone. The log
// (provenance.jsonl) has one line per write, so the record is untouched only when
//   every line about it, or about a file beside it (<record>.visibility.json), is a program's run writing it live;
//   the last of those lines names the bytes in the file, so nobody edited it by hand;
//   it is not missing while the log has lines for it, which is a record somebody removed;
//   no version of it was ever put to a person as a held draft, one that is gone now included, because clearing the
//   draft was somebody's answer.
// An agent's line counts as a person's may, because the CLI logs a person who does not say so as an agent. When the log
// cannot be read, the write is held. A person who answers no at a program's person task that writes nothing leaves no
// line, so that no does not count: not built.

import { createHash } from "node:crypto";
import { Effect } from "effect";
import { VentureFs } from "../core/effect/fs.ts";
import { isRunSession } from "../core/effect/program-run.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { entriesEffect, type Entry } from "../core/provenance.ts";
import { draftFile } from "./gate-drafts.ts";

/** What the rule reads: the record's file, its text as the door judged it, what is written, and what the store says. */
export type ProgramDraft = {
  readonly file: string;
  /** The record's text when the door admitted the write, or null when there was no file. */
  readonly judged: string | null;
  readonly after: unknown;
  /** Whether a body of this type is at its lifecycle's proposed stage, as its kind says. */
  readonly proposed: (_body: unknown) => boolean;
  readonly lines: readonly Pick<Entry, "entity" | "agent" | "sha256">[];
  /** Whether a held draft of the record waits in _drafts/ now. */
  readonly waiting: boolean;
};

/** A logged entity as a path of the venture: a record in another source is <source>://<path>, and one attribute of it ends in #<attribute>. */
const pathOf = (entity: string): string => entity.replace(/^[a-z0-9-]+:\/\//, "").replace(/#[^#/]*$/, "");
/** Whether a line is a program's run writing: the runner's own session, by code and never by a person. */
const byProgram = (l: Pick<Entry, "agent">): boolean => l.agent?.kind === "agent" && l.agent.via === "program" && isRunSession(l.agent.session);
const parsed = (text: string): unknown => { try { return JSON.parse(text); } catch { return null; } };

/** Whether a program's run was the last to write a record: the log's last line about its file is a run's, and names the text in it. Pure. */
export const lastByProgram = (file: string, text: string, lines: readonly Pick<Entry, "entity" | "agent" | "sha256">[]): boolean => {
  const last = lines.findLast((l) => pathOf(l.entity) === file);
  return last !== undefined && byProgram(last) && last.sha256 === createHash("sha256").update(text).digest("hex");
};

/** Why a program's write of a record is still held, or null when it goes live. Pure. */
export function heldFromProgram({ file, judged, after, proposed, lines, waiting }: ProgramDraft): string | null {
  if (!proposed(after)) return "it leaves the proposed stage, and only a person takes it there";
  if (judged !== null && !proposed(parsed(judged))) return "the record is past its proposed stage, so only a person changes it";
  const draft = draftFile(file), beside = `${file.replace(/\.json$/, "")}.`;
  const at = (l: Pick<Entry, "entity">) => pathOf(l.entity);
  if (waiting || lines.some((l) => at(l) === draft || at(l).startsWith(`${draft}.`))) return "a draft of the record was put to a person, so it is theirs to settle";
  const about = lines.filter((l) => at(l) === file || at(l).startsWith(beside));
  if (!about.every(byProgram)) return "someone other than a program has acted on the record";
  if (judged === null) return about.length ? "the record was there before and is gone, and the log does not say who removed it" : null;
  const last = about.findLast((l) => l.entity === file);
  if (!last) return "the log does not say who wrote the record";
  return last.sha256 === createHash("sha256").update(judged).digest("hex") ? null : "the record's file was changed outside the door";
}

/**
 * Whether a person stands behind a record: anybody but a program's run wrote a version of it or said yes to one, or its file
 * was changed outside the door. What was put to a person and refused does not count, because it became no version. Pure.
 */
export const personStands = (file: string, text: string, lines: readonly Pick<Entry, "entity" | "agent" | "sha256">[]): boolean =>
  !lines.filter((l) => pathOf(l.entity) === file).every(byProgram) || !lastByProgram(file, text, lines);

/** personStands over the venture's own log. A log that cannot be read holds the write. */
export const personStandsEffect = Effect.fnUntraced(function* (dir: string, file: string, text: string | null): Effect.fn.Return<boolean, never, "kernel/Files"> {
  return text !== null && (yield* entriesEffect(dir).pipe(Effect.map((lines) => personStands(file, text, lines)), Effect.orElseSucceed(() => true)));
});

/** heldFromProgram over the venture's own log and drafts. What cannot be read holds the write. */
export const programHeldEffect = Effect.fnUntraced(function* (dir: string, file: string, write: Pick<ProgramDraft, "judged" | "after" | "proposed">): Effect.fn.Return<string | null, never, "kernel/Files"> {
  const fs = yield* VentureFs;
  return yield* Effect.gen(function* () {
    const waiting = yield* fs.exists(ventureFile(dir, draftFile(file)));
    return heldFromProgram({ file, ...write, lines: yield* entriesEffect(dir), waiting });
  }).pipe(Effect.orElseSucceed(() => "the log of who wrote the record cannot be read"));
});
