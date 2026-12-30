// The business's own folder as a run's keeper (./keeper.ts): records are files, a write that waits for a person is a draft
// under _drafts/, every write goes through the router's door, and an open run is a file beside its steps.

import { basename, dirname } from "node:path";
import { Effect } from "effect";
import { blobFile, readBlobEffect } from "../../core/blobs.ts";
import { claimFile, claimRun, noteRunAgain, noteRunAnswer, noteRunWait, openRunEffect, openRunVersion, openRuns, runStanding } from "../../core/effect/durable.ts";
import { CannotRun, IoError, type NaiveError, ParseError } from "../../core/effect/errors.ts";
import { readJson, VentureFs } from "../../core/effect/fs.ts";
import { asProgramRun, runSession } from "../../core/effect/program-run.ts";
import { NO_ROUTER, theRouter } from "../../core/effect/router-port.ts";
import { contentHashEffect, entriesEffect, lockFile, recordEffect } from "../../core/provenance.ts";
import { journalFile } from "../../core/timeline-port.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { nowIso } from "../../platform/clock.ts";
import { appendLine } from "../../platform/graph/timeline.ts";
import { lacksRight, notListedPerson, personMeant, signed } from "../decisions.ts";
import { knownKeys, readRuns, recordRun } from "../due.ts";
import { BUILT_ON_DRAFT, draftFile, outOfDate, settle, sidecar } from "../gate-drafts.ts";
import { mayStartWorkerEffect } from "../prerequisites.ts";
import { pinRunSchemaVersion } from "./door-migration.ts";
import { importRecord } from "./import.ts";
import type { Version } from "./beside.ts";
import type { CostEntry, KeeperShape, Rested, Spent, Writer, Written, Wrote } from "./keeper.ts";
import { beganAt, dropRun, freedBy, newsSince, PROGRAMS } from "./open-runs.ts";
import type { Rec } from "./program.ts";
import { filesOf, idOfFile, onlyIdOf, readType, routeOf, subjectAt, typeAt } from "./records.ts";
import { isVentureView } from "../venture-views.ts";
import { blobSha } from "../../store/connectors/contract.ts";
import { versionOf } from "../../store/records.ts";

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

/** The version the door compares a write with: the live file's, null when there is none, and nothing for a type that is not kept one file a record. */
const liveVersion = Effect.fnUntraced(function* (dir: string, type: string, id: string) {
  const fs = yield* VentureFs, files = isVentureView(typeAt(type)) ? [] : filesOf(type);
  if (files.length !== 1) return undefined;
  const at = ventureFile(dir, files[0]!.replace("*", id));
  return (yield* fs.exists(at)) ? blobSha(yield* fs.readText(at)) : null;
});

/** One write through the door, under the task's session, and whether it is live or held. */
const through = Effect.fnUntraced(function* (dir: string, { run, task, actor, person, base, corrects, beside }: Writer, type: string, rec: Rec, from: readonly string[], answers: readonly string[]) {
  const door = theRouter();
  if (!door) return { ok: false, error: NO_ROUTER } satisfies Wrote;
  const by = { run, task, ...(corrects ? { corrects } : {}) };
  const said = {
    venture: `./${basename(dir)}`, workspace: dirname(dir), route: routeOf(type, rec.id), action: "write", input: rec.value, actor: person ? "person" : "agent", actor_id: person ?? actor, via: "program",
    provenance: { agent: { id: person ?? actor, session: runSession(by) }, ...(answers.length ? { activity: "accept" } : {}), derived_from: [...answers, ...from] },
    ...(base === undefined ? {} : { base }),
  };
  // The run's own write is marked as the run's (EE-531), which nothing else in this process does. A person's is theirs.
  const a = yield* door(person === undefined ? asProgramRun(said, beside ? { ...by, beside } : by) : said).pipe(Effect.catch((e: NaiveError) => Effect.succeed({ ok: false, error: e.message })));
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

/** The place among `places` that a record is at, and its id, by its route or by its file, which is how the door writes a version down. Pure. */
const placedAt = (places: readonly string[], name: string): { readonly place: string; readonly id: string } | null => {
  for (const place of places) {
    const only = onlyIdOf(place);
    if (only !== null ? name === place || filesOf(place).includes(name) : name.startsWith(`${place}/`) && !name.endsWith(".json")) return { place, id: only ?? name.slice(place.length + 1) };
    for (const pattern of only === null ? filesOf(place) : []) {
      const [before = "", after] = pattern.split("*");
      if (after !== undefined && name.startsWith(before) && name.endsWith(after)) return { place, id: name.slice(before.length, name.length - after.length) };
    }
  }
  return null;
};

/**
 * What the live records at these places rest on, from the log (`KeeperShape.rests`). A draft's lines count once its record is
 * live. A line that names a draft, and no version, means the record that draft became: its version is worked out from the
 * bytes the log kept of it (../../core/blobs.ts), and it is left out when those are gone. The Markdown page that goes with
 * a record, such as a handoff's brief, is logged under the record's route and says nothing of what it rests on.
 */
const restsAt = Effect.fnUntraced(function* (dir: string, places: readonly string[], tasks: readonly string[]) {
  const log = yield* entriesEffect(dir), fs = yield* VentureFs, names = new Set(tasks);
  type Line = (typeof log)[number];
  const by = (e: Line) => { const [, run, task] = /^run:([^/]+)\/(.+)$/.exec(e.agent?.session ?? "") ?? []; return run === undefined || task === undefined ? null : { run, task }; };
  const isDraft = (e: Line): boolean => e.entity.startsWith("_drafts/");
  /** The record a draft became, and the version it was then, as the log stood at line `until`. */
  const became = Effect.fnUntraced(function* (draft: string, until: number) {
    const from = log.findLastIndex((e, n) => n < until && e.entity === draft);
    const e = log.find((x, n) => n > from && n < until && !isDraft(x) && draftFile(x.entity) === draft), at = e?.route === undefined ? null : placedAt(places, e.route);
    if (!e?.sha256 || at === null) return [];
    const kept = blobFile(dir, e.sha256), read = yield* readBlobEffect(dir, e.sha256).pipe(
      Effect.flatMap((bytes) => Effect.try({ try: () => versionOf(JSON.parse(String(bytes))), catch: (cause) => new ParseError({ path: kept, cause }) })),
      Effect.catchTags({ NotFound: () => Effect.succeed(null), ParseError: () => Effect.succeed(null) }));
    return read === null ? [] : [{ ...at, read }];
  });
  const readFor = Effect.fnUntraced(function* (e: Line, until: number) {
    const on = new Map<string, Rested["on"][number]>();
    for (const from of e.derived_from ?? []) {
      const [, route, read] = /^(.+)@([0-9a-f]{12})$/.exec(from) ?? [], at = route === undefined ? null : placedAt(places, route);
      const found = at !== null && read !== undefined ? [{ ...at, read }] : from.startsWith("_drafts/") && from !== draftFile(e.entity) && from !== e.entity ? yield* became(from, until) : [];
      for (const x of found) if (!on.has(`${x.place}/${x.id}`)) on.set(`${x.place}/${x.id}`, x);
    }
    return [...on.values()];
  });
  /** The page beside a record, which is no version of it. */
  const isPage = (e: Line, place: string): boolean => e.entity.endsWith(".md") && !filesOf(place).some((f) => f.endsWith(".md"));
  const last = new Map<string, Rested>(), newest = new Map<string, { readonly e: Line; readonly key: string | null }>(), drafted = new Map<string, readonly Line[]>();
  for (const [n, e] of log.entries()) {
    const at = e.route === undefined ? null : placedAt(places, e.route);
    if (at !== null && isPage(e, at.place)) continue;
    if (isDraft(e)) { drafted.set(e.entity, e.activity === "draft" ? [...drafted.get(e.entity) ?? [], e] : []); continue; }
    const draft = draftFile(e.entity), run = by(e)?.run;
    const lines = (drafted.get(draft) ?? []).filter((d) => e.derived_from?.includes(draft) || (run !== undefined && by(d)?.run === run));
    drafted.delete(draft);
    if (at === null) continue;
    // A draft that somebody took word for word is still what its task wrote.
    const wrote = [...lines, e].findLast((l) => by(l) !== null && l.sha256 === e.sha256);
    newest.set(`${at.place}/${at.id}`, { e, key: wrote ? `${at.place}/${at.id} ${by(wrote)!.task}` : null });
    for (const line of [...lines, e]) {
      const task = by(line)?.task;
      if (task === undefined || !names.has(task)) continue;
      const key = `${at.place}/${at.id} ${task}`;
      last.delete(key);
      last.set(key, { ...at, task, on: yield* readFor(line, n) });
    }
  }
  for (const { e, key } of newest.values()) {
    const wrote = key === null ? undefined : last.get(key), file = ventureFile(dir, e.entity);
    if (wrote && e.sha256 && (yield* fs.exists(file)) && (yield* contentHashEffect(file)) === e.sha256) last.set(key!, { ...wrote, stands: true });
  }
  return [...last.values()];
});

/**
 * The versions of one record, from the log and the bytes each line names (`KeeperShape.versions`). A draft's lines come
 * before the version they became, or last while it waits. A version that was put in the file outside the door is nobody's.
 */
const versionsAt = Effect.fnUntraced(function* (dir: string, place: string, id: string) {
  const fs = yield* VentureFs, log = yield* entriesEffect(dir), out: Version[] = [];
  type Line = (typeof log)[number];
  const by = (e: Line) => { const [, run, task] = /^run:([^/]+)\/(.+)$/.exec(e.agent?.session ?? "") ?? []; return { run, task: task ?? null }; };
  const said = (e: Line) => (e.sha256 ? readBlobEffect(dir, e.sha256).pipe(Effect.map((b) => JSON.parse(b.toString("utf8")) as Rec["value"]), Effect.orElseSucceed(() => null)) : Effect.succeed(null));
  const keep = Effect.fnUntraced(function* (e: Line, more: Partial<Version> = {}) { const value = yield* said(e); if (value) out.push({ task: by(e).task, value, ...more }); });
  for (const file of filesOf(place).map((f) => f.replace("*", id))) {
    const draft = draftFile(file), at = ventureFile(dir, file);
    // `passed` once the record changed beside a draft: that draft may still wait, and a line of another run then begins a new one.
    let drafted: readonly Line[] = [], passed = false, last: string | undefined;
    const sameRun = (a: Line | undefined, b: Line): boolean => a !== undefined && by(a).run !== undefined && by(a).run === by(b).run;
    for (const e of log) {
      if (e.entity === draft) { drafted = e.activity !== "draft" ? [] : passed && !sameRun(drafted.at(-1), e) ? [e] : [...drafted, e]; passed = false; }
      if (e.entity !== file) continue;
      const taken = e.derived_from?.includes(draft) === true;
      const became = drafted.filter((d) => taken || sameRun(d, e));
      for (const d of became) yield* keep(d);
      yield* keep(e, taken ? { task: null } : {});
      drafted = drafted.filter((d) => !became.includes(d));
      passed = true;
      last = e.sha256;
    }
    if ((yield* fs.exists(at)) && (yield* contentHashEffect(at)) !== last) out.push({ task: null, value: (yield* readJson(at)) as Rec["value"] });
    if (yield* fs.exists(ventureFile(dir, draft))) for (const d of drafted) yield* keep(d, { waits: true });
  }
  return out;
});

/** What the business's model answers used, from their journal. */
const costsIn = Effect.fnUntraced(function* (dir: string, run?: string) {
  const fs = yield* VentureFs, path = journalFile(dir, "costs")!;
  if (!(yield* fs.exists(path))) return [];
  const text = yield* fs.readText(path);
  const lines = yield* Effect.try({ try: () => text.split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as CostEntry & { readonly seq?: number; readonly prev?: string; readonly hash?: string; readonly timeline_key?: string }), catch: (cause) => new ParseError({ path, cause }) });
  return lines.filter((l) => run === undefined || l.run === run).map(({ seq: _seq, prev: _prev, hash: _hash, timeline_key: _key, ...entry }): CostEntry => entry);
});

/** Adds one entry to that journal. One process holds a run, so nobody else numbers its attempts meanwhile. */
const spend = Effect.fnUntraced(function* (dir: string, what: Spent) {
  const attempt = 1 + (yield* costsIn(dir, what.run)).filter((e) => e.step === what.step).length;
  const entry: CostEntry = { ...what, attempt, at: nowIso() };
  yield* appendLine(dir, "costs", entry, [], `${what.run}/${what.step}/${attempt}`).pipe(Effect.mapError((e) => e._tag === "ChainBroken" ? new IoError({ path: journalFile(dir, "costs")!, op: "append", cause: e }) : e));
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
  moved: (type, id) => movedSince(dir, type, id),
  version: (type, id) => liveVersion(dir, type, id),
  answers: (type, id) => Effect.filter(draftsOf(type, id), (f) => VentureFs.pipe(Effect.flatMap((fs) => fs.exists(ventureFile(dir, f))))),
  rivalled: (draft) => (sidecar(dir, draft)?.variants.length ?? 1) >= 2,
  write: (by, type, rec, from, answers) => through(dir, by, type, rec, from, answers),
  settle: (type, id, by, withdrawn) => settleHeld(dir, type, id, by, withdrawn && { session: runSession(withdrawn) }),
  walks: true,
  hold: (record) => Effect.asVoid(lockFile(claimFile(dir, "records", record))),
  answer: (rule) => rule,
  text: (source) => VentureFs.pipe(Effect.flatMap((fs) => fs.readText(ventureFile(dir, `raw/sources/${source}/text.md`)))),
  wrote: (places, run) => wroteAt(dir, places, run),
  rests: (places, tasks) => restsAt(dir, places, tasks),
  versions: (place, id) => versionsAt(dir, place, id),
  meant: (said) => Effect.sync(() => personMeant(dir, said)),
  stranger: (person) => Effect.sync(() => notListedPerson(dir, person)),
  lacks: (person, right, record) => Effect.sync(() => lacksRight(dir, person, right, record)),
  signed: (was, next, person) => Effect.sync(() => signed(dir, was, next, person, "program")),
  need: (type, by, today) => Effect.asVoid(importRecord(dir, type, by, { required: true, today })),
  subject: (type, place, id) => subjectAt(type, place, dir, id),
  runs: {
    may: (key, fn, process) => mayStart(dir, key, fn, process),
    ended: (line) => recordRun(dir, line),
    spent: (what) => spend(dir, what),
    costs: (run) => costsIn(dir, run),
    scheduled: true,
    engine: null,
    within: (work) => work,
    claim: (name) => Effect.asVoid(claimRun(dir, PROGRAMS, name)),
    standing: (name) => Effect.zipWith(runStanding(dir, PROGRAMS, name), openRunVersion(dir, PROGRAMS, name), (at, version) => at && { ...at, version }),
    open: (name, version, _places, rerun) => openRunEffect(dir, PROGRAMS, name, undefined, version, rerun).pipe(Effect.tap((run) => pinRunSchemaVersion(dir, run))),
    ran: (run) => readRuns(dir).pipe(Effect.map((lines) => lines.findLast((l) => l.run === run) ?? null)),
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
