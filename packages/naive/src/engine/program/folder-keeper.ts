// The business's own folder as a run's keeper (./keeper.ts): records are files, a write that waits for a person is a draft
// under _drafts/, every write goes through the router's door, and an open run is a file beside its steps.

import { basename, dirname } from "node:path";
import { Effect } from "effect";
import { claimFile, claimRun, noteRunAgain, noteRunAnswer, noteRunWait, openRunEffect, openRunVersion, openRuns, runStanding } from "../../core/effect/durable.ts";
import { CannotRun, type NaiveError } from "../../core/effect/errors.ts";
import { readJson, VentureFs } from "../../core/effect/fs.ts";
import { asProgramRun, runSession } from "../../core/effect/program-run.ts";
import { NO_ROUTER, theRouter } from "../../core/effect/router-port.ts";
import { entriesEffect, lockFile, recordEffect, withoutVersion } from "../../core/provenance.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { versionOf } from "../../store/records.ts";
import { lacksRight, notListedPerson, personMeant, signed } from "../decisions.ts";
import { knownKeys, recordRun } from "../due.ts";
import { BUILT_ON_DRAFT, draftFile, outOfDate, settle, sidecar } from "../gate-drafts.ts";
import { mayStartWorkerEffect } from "../prerequisites.ts";
import { pinRunSchemaVersion } from "./door-migration.ts";
import { importRecord } from "./import.ts";
import type { KeeperShape, Writer, Written, Wrote } from "./keeper.ts";
import { beganAt, dropRun, freedBy, newsSince, PROGRAMS } from "./open-runs.ts";
import type { Rec } from "./program.ts";
import { filesOf, idOfFile, onlyIdOf, readType, routeOf, subjectAt } from "./records.ts";

/** The provenance log's lines, as the runner reads them: what was written, from what, and under which session. */
const logged = Effect.fnUntraced(function* (dir: string) {
  const fs = yield* VentureFs, log = ventureFile(dir, "provenance.jsonl");
  if (!(yield* fs.exists(log))) return [];
  return (yield* fs.readText(log)).split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l) as { readonly entity: string; readonly activity: string; readonly derived_from?: readonly string[]; readonly agent?: { readonly session?: string } }]; } catch { return []; } });
});

/** The records of a type held as drafts for a person to accept (../gate-drafts.ts): what an agent's write became when the door did not let it go live. With a run, only the drafts that run was the last to write, by the log. One that cannot be read fails with its file's name; one settled since the folder was listed is gone. */
const heldOf = Effect.fnUntraced(function* (dir: string, type: string, run?: string) {
  const fs = yield* VentureFs;
  const folder = ventureFile(dir, "_drafts");
  if (!(yield* fs.exists(folder))) return [];
  const waiting = yield* fs.list(folder);
  const log = run === undefined || !waiting.length ? [] : yield* logged(dir);
  const ours = (file: string): boolean => run === undefined || log.findLast((l) => l.entity === file)?.agent?.session?.startsWith(`run:${run}/`) === true;
  const out: Rec[] = [];
  for (const pattern of filesOf(type)) {
    const [before = "", after] = draftFile(pattern).replace(/^_drafts\//, "").split("*");
    for (const name of waiting.toSorted()) {
      if (after === undefined ? name !== before : !(name.startsWith(before) && name.endsWith(after) && !name.slice(before.length, name.length - after.length).includes("__"))) continue;
      const held = `_drafts/${name}`;
      if (!ours(held)) continue;
      const v = yield* readJson(`${folder}/${name}`).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)));
      if (v !== null && typeof v === "object") out.push({ id: after === undefined ? idOfFile(pattern) : name.slice(before.length, name.length - after.length), value: v as Record<string, unknown>, held });
    }
  }
  return out;
});

/** Where the draft of one record waits, by each file its type may keep it in. */
const draftsOf = (type: string, id: string): readonly string[] => filesOf(type).map((p) => draftFile(p.replace("*", id)));
/**
 * Whether the live record changed after this run drafted a change to it, by the door's own rule (`outOfDate` in
 * ../gate-drafts.ts). A person's yes is checked by the door itself; this is for what the run does on its own drafts.
 */
const movedSince = Effect.fnUntraced(function* (dir: string, type: string, id: string) {
  const fs = yield* VentureFs, log = yield* logged(dir);
  for (const file of filesOf(type).map((p) => p.replace("*", id))) {
    const at = ventureFile(dir, file);
    if ((yield* fs.exists(at)) && outOfDate(log, { draft: draftFile(file), file, live: yield* fs.readText(at) })) return true;
  }
  return false;
});

/** The route of the record a file keeps, when it is kept at one of these places. */
const routeAmong = (places: readonly string[], file: string): string | undefined => {
  for (const place of places) for (const [before = "", after] of filesOf(place).map((p) => p.split("*"))) {
    if (after === undefined ? file === before : file.startsWith(before) && file.endsWith(after) && !file.slice(before.length, file.length - after.length).includes("/")) return routeOf(place, idOfFile(file));
  }
  return undefined;
};

/**
 * The live records of a type whose last write names a version of a record at one of these places that is no longer the
 * live one, by the log. A record that went live by a person's yes was written from what its draft names. What a record
 * said before is no news to it.
 */
const shakenOf = Effect.fnUntraced(function* (dir: string, type: string, places: readonly string[]) {
  const fs = yield* VentureFs, out = new Map<string, readonly [string, ...string[]]>(), recs = yield* readType(dir, type);
  if (!recs.length) return out;
  const log = yield* logged(dir), last = (entity: string) => log.findLast((l) => l.entity === entity && l.derived_from !== undefined)?.derived_from ?? [];
  for (const r of recs) for (const own of filesOf(type).map((p) => p.replace("*", r.id))) {
    const from = new Set(last(own).flatMap((d) => (d.startsWith("_drafts/") ? last(withoutVersion(d)) : [d])));
    const [one, ...more] = (yield* Effect.forEach(from, Effect.fnUntraced(function* (d) {
      const file = withoutVersion(d), at = ventureFile(dir, file), route = file === own || file === d ? undefined : routeAmong(places, file);
      return route !== undefined && (!(yield* fs.exists(at)) || `${file}@${versionOf(yield* readJson(at))}` !== d) ? [route] : [];
    }))).flat();
    if (one !== undefined) out.set(r.id, [one, ...more]);
  }
  return out;
});

/**
 * Settles the draft a person's live write answers: it, its variants and its sidecar go (../gate-drafts.ts). A draft the
 * run takes back became no record, so the log says it was withdrawn before the file goes: a draft that is gone with no
 * line for it is a fault (../../platform/check-timeline.ts).
 */
const settleHeld = Effect.fnUntraced(function* (dir: string, type: string, id: string, by: string, withdrawn?: { readonly session: string }) {
  const fs = yield* VentureFs;
  for (const file of draftsOf(type, id)) {
    if (!(yield* fs.exists(ventureFile(dir, file)))) continue;
    if (withdrawn) yield* recordEffect(dir, { entity: file, route: routeOf(type, id), activity: "withdraw", agent: { kind: "agent", via: "program", id: by, session: withdrawn.session } });
    yield* Effect.try({ try: () => settle(dir, file, { by }), catch: (e) => new CannotRun({ message: `the draft ${file} is live and could not be cleared: ${String(e)}` }) });
  }
});

/** One write through the door, under the task's session, and whether it is live or held. */
const through = Effect.fnUntraced(function* (dir: string, { run, task, actor, person }: Writer, type: string, rec: Rec, from: readonly string[], answers: readonly string[]) {
  const door = theRouter();
  if (!door) return { ok: false, error: NO_ROUTER } satisfies Wrote;
  const by = { run, task };
  const said = {
    venture: `./${basename(dir)}`, workspace: dirname(dir), route: routeOf(type, rec.id), action: "write", input: rec.value, actor: person ? "person" : "agent", actor_id: person ?? actor, via: "program",
    provenance: { agent: { id: person ?? actor, session: runSession(by) }, ...(answers.length ? { activity: "accept" } : {}), derived_from: [...answers, ...from] },
  };
  // The run's own write is marked as the run's (EE-531), which nothing else in this process does. A person's is theirs.
  const a = yield* door(person === undefined ? asProgramRun(said, by) : said).pipe(Effect.catch((e: NaiveError) => Effect.succeed({ ok: false, error: e.message })));
  if (!a.ok) return { ok: false, error: "gate_rule" in a && a.gate_rule === "draft-out-of-date" ? "the live record changed after this draft was written, so a yes would put the older one over it. Say no, and it is drafted again from the record as it is now" : a.error ?? "the door refused the write" };
  const got = "result" in a ? a.result as { readonly draft?: unknown; readonly written?: unknown; readonly gate_rule?: unknown } | null | undefined : null;
  if (got?.draft !== true) return { ok: true };
  // The door may take a write and hold it, a person's too where a source opens a pull request. Then nothing is live.
  return { ok: true, held: true, ...(typeof got.written === "string" && /^_drafts\/.*\.draft$/.test(got.written) ? { draft: got.written } : {}), ...(got.gate_rule === BUILT_ON_DRAFT ? { waits: true } : {}) };
});

/** What runs wrote at these places, from the log. A person's task writes as the person, and everything else of a run as the function's agent. */
const wroteAt = Effect.fnUntraced(function* (dir: string, places: readonly string[], run?: string) {
  return (yield* entriesEffect(dir)).flatMap((e): readonly Written[] => {
    const at = /^run:([^/]+)\/(.+)$/.exec(e.agent?.session ?? ""), by = e.agent?.id, place = places.find((p) => e.route === p || e.route?.startsWith(`${p}/`) === true);
    if (at === null || by === undefined || place === undefined || (run !== undefined && at[1] !== run)) return [];
    return [{ place, id: onlyIdOf(place) ?? e.route!.slice(place.length + 1), run: at[1]!, task: at[2]!, by, person: !by.endsWith("-agent"), at: e.at, hash: e.hash }];
  });
});

/** Fails when the business does not run the function, or the process is blocked. */
const mayStart = Effect.fnUntraced(function* (dir: string, key: string, fn: string, process: string) {
  if (!(yield* knownKeys(dir)).includes(key)) return yield* new CannotRun({ message: `this business does not list the function ${fn} in venture.json, so ${process} was not started. To add it, run: naive add ${fn}` });
  yield* mayStartWorkerEffect(dir, key);
});

/** The keeper of the business in the folder `dir`. */
export const folderKeeper = (dir: string): KeeperShape => ({
  read: (type) => readType(dir, type),
  held: (type, run) => heldOf(dir, type, run),
  shaken: (type, places) => shakenOf(dir, type, places),
  moved: (type, id) => movedSince(dir, type, id),
  answers: (type, id) => Effect.filter(draftsOf(type, id), (f) => VentureFs.pipe(Effect.flatMap((fs) => fs.exists(ventureFile(dir, f))))),
  rivalled: (draft) => (sidecar(dir, draft)?.variants.length ?? 1) >= 2,
  write: (by, type, rec, from, answers) => through(dir, by, type, rec, from, answers),
  settle: (type, id, by, withdrawn) => settleHeld(dir, type, id, by, withdrawn && { session: runSession(withdrawn) }),
  walks: true,
  hold: (record) => Effect.asVoid(lockFile(claimFile(dir, "records", record))),
  text: (source) => VentureFs.pipe(Effect.flatMap((fs) => fs.readText(ventureFile(dir, `raw/sources/${source}/text.md`)))),
  wrote: (places, run) => wroteAt(dir, places, run),
  meant: (said) => Effect.sync(() => personMeant(dir, said)),
  stranger: (person) => Effect.sync(() => notListedPerson(dir, person)),
  lacks: (person, right, record) => Effect.sync(() => lacksRight(dir, person, right, record)),
  signed: (was, next, person) => Effect.sync(() => signed(dir, was, next, person, "program")),
  need: (type, by, today) => Effect.asVoid(importRecord(dir, type, by, { required: true, today })),
  subject: (type, place, id) => subjectAt(type, place, dir, id),
  runs: {
    may: (key, fn, process) => mayStart(dir, key, fn, process),
    ended: (line) => recordRun(dir, line),
    scheduled: true,
    engine: null,
    within: (work) => work,
    claim: (name) => Effect.asVoid(claimRun(dir, PROGRAMS, name)),
    standing: (name) => Effect.zipWith(runStanding(dir, PROGRAMS, name), openRunVersion(dir, PROGRAMS, name), (at, version) => at && { ...at, version }),
    open: (name, version) => openRunEffect(dir, PROGRAMS, name, undefined, version).pipe(Effect.tap((run) => pinRunSchemaVersion(dir, run))),
    began: (name) => beganAt(dir, name),
    waits: (name, on) => noteRunWait(dir, PROGRAMS, name, on),
    answered: (name, answer) => noteRunAnswer(dir, PROGRAMS, name, answer),
    again: (name, again) => noteRunAgain(dir, PROGRAMS, name, again),
    close: (name, run) => dropRun(dir, name, run),
    freed: (on) => freedBy(dir, on),
    news: (on) => newsSince(dir, on),
    list: () => openRuns(dir, PROGRAMS),
  },
});
