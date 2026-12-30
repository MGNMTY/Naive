// A run's keeper (./keeper.ts) on Postgres. Every call goes to the tables as one signed-in person, with the run named as
// speaking for them, so the tables decide what the run may see and write (../../store/postgres/tables.sql): what it writes
// where a person must approve waits as a draft, and only that person's own answer makes it live.
//
// A claim and a hold are locks of one database session, so they end when the process that holds them dies. The address must
// therefore be the database's direct one and never a pooled one.
//
// A decision is signed as on files (`signed` below, `signedAs` in ../decisions.ts). One a run says is settled waits for a person.
//
// Not built: the text of a raw source, so a decision that cites a file which is no record is refused.

import { Effect, Fiber, Layer } from "effect";
import type { Scope } from "effect/Scope";
import * as SqlClient from "effect/sql/SqlClient";
import { CannotRun, isNaiveError, type NaiveError, Refused } from "../../core/effect/errors.ts";
import { Request } from "../../records/types/request.record.ts";
import type { WorkflowRun } from "../due.ts";
import { versionOf } from "../../store/records.ts";
import { engine as jobsEngine, JobsDatabase } from "../../store/postgres/jobs.ts";
import { type Read, Records, type RecordsShape, type Session, sha256, type Value } from "../../store/postgres/records.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { namedGivers } from "../../records/reason-givers.ts";
import type { DecisionRecord as Decision, Venture } from "../../records/types/records.d.ts";
import { signedAs } from "../decisions.ts";
import { decisionAdmission } from "../kinds/decision.ts";
import type { Version } from "./beside.ts";
import { RecordMissing, requestFor } from "./import.ts";
import { type CostEntry, Keeper, type KeeperShape, type Rested, type Writer, type Written, type Wrote } from "./keeper.ts";
import { type Saw, sawOf, type Seen, seenOf } from "./open-runs.ts";
import type { Rec } from "./program.ts";
import { onlyIdOf, recordInFile, typeAt } from "./records.ts";
import { onRecords } from "./rule-files.ts";
import { isLive } from "./subject.ts";

const REQUESTS = Request.route ?? "operations/requests";
const notYet = (what: string) => new CannotRun({ message: `${what} is not built on Postgres yet` });
/** A failure in the words of whoever asked. What the database itself said stays in the cause, for the log. */
export const told = (e: unknown): NaiveError => isNaiveError(e) ? e : new CannotRun({ message: "Naive cannot reach its records now, so this was not finished. What was saved before is kept. Try again in a moment", cause: e });

/** Whether a crash came from the database or from the engine that stands on it, which then has no words of its own. Pure. */
const isLost = (e: unknown): boolean => {
  const { _tag, cause } = (typeof e === "object" && e !== null ? e : {}) as { readonly _tag?: unknown; readonly cause?: unknown };
  return _tag === "SqlError" || _tag === "PersistenceError" || (cause !== undefined && cause !== e && isLost(cause));
};

/** The text a record has as a file, so that its sha256 is the same wherever the business is kept. Pure. */
const asFile = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;
/** Whether a citation names a file of the business, and not a page on the web or another record's id. Pure. */
const isFile = (ref: string): boolean => /\.[a-z0-9]+$/i.test(ref) && !ref.includes("..") && !ref.startsWith("/") && !ref.includes("://");

/** The record a run names, `strategy/swot` or `strategy/icp/acme`, by its type and id. Pure. */
export const namedBy = (route: string): Omit<Read, "n"> => {
  const only = onlyIdOf(route), cut = route.lastIndexOf("/");
  return only === null ? { type: typeAt(route.slice(0, cut)), id: route.slice(cut + 1) } : { type: typeAt(route), id: only };
};

/** The keeper of one business for the person who signed in. A person's answer counts only when it is theirs. */
export const postgresKeeper = (records: RecordsShape, sql: SqlClient.SqlClient, person: Session, engine: KeeperShape["runs"]["engine"], dir: string): KeeperShape => {
  /** Who writes: an assistant by its own key, or else the run, which signs as a program whatever name it was started under. */
  const speaking = (actor: string): Session => ({ ...person, via: person.via ?? (actor.startsWith("program:") ? actor : `program:${actor}`) });
  const run = speaking("a run"), lockOf = (what: string) => `${person.business} ${what}`;
  const read = (place: string) => records.list(run, typeAt(place)).pipe(Effect.map((ks) => ks.map((k): Rec => ({ id: k.id, value: k.value }))), Effect.mapError(told));
  const waiting = (place: string) => records.waiting(run).pipe(Effect.map((ds) => ds.filter((d) => d.type === typeAt(place))), Effect.mapError(told));
  const asRun = <A, E>(work: Effect.Effect<A, E>) => records.as(run, work).pipe(Effect.mapError(told));

  /** Holds one name for as long as the scope lasts, on a connection of its own. */
  const lock = (what: string, wait: boolean): Effect.Effect<boolean, NaiveError, Scope> => Effect.gen(function* () {
    const c = yield* sql.reserve, key = [lockOf(what)] as const;
    if (wait) yield* c.executeRaw("select pg_advisory_lock(hashtextextended($1, 0))", key);
    else {
      const [got] = yield* c.execute("select pg_try_advisory_lock(hashtextextended($1, 0)) as held", key, undefined);
      if (got?.held !== true) return false;
    }
    yield* Effect.addFinalizer(() => Effect.ignore(c.executeRaw("select pg_advisory_unlock(hashtextextended($1, 0))", key)));
    return true;
  }).pipe(Effect.mapError(told));

  /** What a write was worked out from: the exact versions its names stand for, and the drafts. A draft that is live by now stands for the record it became. One that is no version here is an error, never left out. */
  const restsOn = Effect.fnUntraced(function* (from: readonly string[]) {
    const reads: Read[] = [], builtOn: Omit<Read, "n">[] = [], open = from.some((f) => !f.includes("@")) ? yield* records.waiting(run) : [];
    for (const f of new Set(from)) {
      const cut = f.lastIndexOf("@");
      if (cut < 0) { const d = open.find((x) => x.draft === f); if (d) builtOn.push({ type: d.type, id: d.id }); else reads.push(...yield* became(f)); continue; }
      const { type, id } = namedBy(f.slice(0, cut)), was = (yield* records.history(run, type, id)).findLast((k) => versionOf(k.value) === f.slice(cut + 1));
      if (!was) return yield* new Refused({ rule: "not-read", message: `${f} is no version of a record here, so nothing is written from it` });
      reads.push({ type, id, n: was.n });
    }
    return { reads, builtOn };
  });
  /** The version of the record a draft became: the one a yes to it made, else the newest, for a draft that waited only for others. None for a draft that became no record, or that this person may not see. */
  const became = (draft: string) => records.as(run, sql<Read>`select d.type, d.id, v.n from draft d join version v on v.business = d.business and v.type = d.type and v.id = d.id where d.draft::text = ${draft} and d.verdict <> 'no' order by (v.draft = d.draft) desc nulls last, v.n desc limit 1`);
  const newest = (type: string, id: string) => records.as(run, sql<{ n: number }>`select newest(${type}, ${id}) as n`).pipe(Effect.map((rows) => rows[0]?.n ?? 0));

  const newestOf = (who: Session, type: string, id: string) => Effect.map(records.list(who, type), (rs) => rs.find((r) => r.id === id)?.value);
  /** The phase in the business's own record, for whoever may read it, or null when it says none. */
  const phase = Effect.map(newestOf(person, "venture", person.business), (v) => (v?.["phase"] as Venture["phase"] | undefined) ?? null);

  /** The sha256 of each record these reasons cite, as it stands now. What the person cannot see or Postgres does not keep is refused by name, so nobody signs for less than the reasons say. */
  const cited = Effect.fnUntraced(function* (reasons: Decision["reasons"]) {
    const now = new Map<string, string>();
    for (const ref of new Set((reasons ?? []).flatMap((r) => (r.citations ?? []).map((c) => c.ref)).filter(isFile))) {
      const at = recordInFile(ref), unkept = new Refused({ rule: "cannot-freeze", message: `a reason cites the file ${ref}, which Postgres does not keep yet, so this cannot be signed with it` });
      if (!at) return yield* unkept;
      const [may] = yield* records.as(person, sql<{ ok: boolean }>`select i_can('read', ${at.type}) as ok`);
      if (may?.ok !== true) return yield* new Refused({ rule: "cannot-freeze", message: `a reason cites ${ref}, which ${person.person} may not read, so they cannot sign for it` });
      const value = yield* newestOf(person, at.type, at.id);
      // A record in JSON that is gone is signed without a version, as on files. A text may well be there in the folder, so nobody can tell.
      if (value !== undefined) now.set(ref, sha256(asFile(value))); else if (!ref.endsWith(".json")) return yield* unkept;
    }
    return now;
  });

  /** Why a decision may not move this way, or null, by the table files use too (../kinds/decision.ts). Whether the move waits for a person is the tables' to say. */
  const cannot = Effect.fnUntraced(function* (type: string, rec: Rec, theirs: boolean) {
    if (type !== DecisionRecord.id) return null;
    const was = yield* newestOf(theirs ? person : run, type, rec.id), at = theirs ? yield* phase : null;
    const late = !(at === "discovery" || at === "validation") || was?.["door"] === "one-way" || rec.value["door"] === "one-way";
    const said = decisionAdmission(was ?? null, rec.value, { actor: theirs ? "person" : "agent", acting: !theirs, id: theirs ? person.person : null }, { late, override: null });
    return said.then === "refuse" ? said.why : null;
  });

  const write = (by: Writer, place: string, rec: Rec, from: readonly string[], answers: readonly string[]): Effect.Effect<Wrote> => Effect.gen(function* () {
    const type = typeAt(place), theirs = by.person !== undefined;
    if (theirs && (by.person !== person.person || person.via !== null)) return { ok: false, error: `${by.person} is not who is signed in here, so the answer is not theirs` };
    const who = theirs ? person : speaking(by.actor), why = yield* cannot(type, rec, theirs);
    if (why !== null) return { ok: false, error: why };
    const draft = theirs && answers.length ? (yield* records.waiting(person)).find((d) => answers.includes(d.draft)) : undefined;
    // Each reason on a decision says who gave it, and that is written here, whatever the writer sent (EE-031, EE-683).
    const stands = type === DecisionRecord.id ? [yield* newestOf(who, type, rec.id), draft?.value].filter((v) => v !== undefined) : null;
    const value = (stands ? namedGivers(rec.value, stands, theirs ? { kind: "person", id: person.person } : { kind: "agent", id: by.actor }) : rec.value) as Value;
    if (draft) {
      const shown = (yield* restsOn(from)).reads;
      yield* records.decide(person, draft.draft, true, undefined, JSON.stringify(draft.value) === JSON.stringify(value) ? undefined : value, draft.rev, `run:${by.run}/${by.task}`, undefined, shown);
      return { ok: true };
    }
    const { reads, builtOn } = yield* restsOn(from);
    // A change is made to the version its writer read, so one written over a newer version is refused.
    // One yes may take a record through more than one state, a version for each, so what this same yes wrote is no newer version.
    const task = `run:${by.run}/${by.task}`, read = reads.find((r) => r.type === type && r.id === rec.id)?.n;
    const others = theirs && read !== undefined ? yield* records.as(person, sql`select 1 from version where type = ${type} and id = ${rec.id} and n > ${read} and (task is distinct from ${task} or person <> ${person.person})`) : [null];
    const base = read === undefined || !others.length ? yield* newest(type, rec.id) : read;
    const did = yield* records.change(who, { type, id: rec.id, base, value, reads, task, ...(builtOn.length ? { builtOn } : {}), ...(by.beside ? { beside: true } : {}) });
    return "waits" in did ? { ok: true, held: true, draft: did.waits, ...(did.asks ? {} : { waits: true }) } : { ok: true };
  }).pipe(Effect.catch((e) => Effect.succeed<Wrote>({ ok: false, error: told(e).message })));

  /** The line each finished run left, the oldest first. */
  const runLog = asRun(sql<{ ended: WorkflowRun }>`select ended from run where ended is not null order by closed`).pipe(Effect.map((rows) => rows.map((r) => r.ended)));

  /** Changes the open run of one name. */
  const onRun = (name: string, set: ReturnType<typeof sql<object>>) => Effect.asVoid(asRun(sql`update run set ${set} where name = ${name} and closed is null`));
  const json = (v: unknown) => sql`${JSON.stringify(v ?? null)}::text::json`;
  const seenNow = (places: readonly string[]) => Effect.map(Effect.forEach(places, (p) => Effect.map(read(p), (rs) => [p, rs] as const)), (all) => new Map(all));

  return {
    read,
    wrote: (places, of) => asRun(sql<{ type: string; id: string; value: Value; person: string; via: string | null; at: Date; task: string }>`select type, id, value, person, via, at, task from version where task like ${`run:${of ?? ""}%`} order by at, n`).pipe(
      Effect.map((rows) => rows.flatMap((r): readonly Written[] => {
        const by = /^run:([^/]+)\/(.+)$/.exec(r.task), place = places.find((p) => typeAt(p) === r.type);
        return by === null || place === undefined ? [] : [{ place, id: r.id, run: by[1]!, task: by[2]!, by: r.via ?? r.person, person: r.via === null, at: r.at.toISOString(), hash: versionOf(r.value) }];
      }))),
    // The last draft counts with what its version rests on, which also holds what the drafts it was built on became. What only the person who said yes was shown is theirs, not the drafting task's.
    rests: (places, tasks) => asRun(Effect.gen(function* () {
      const placeOf = new Map(places.map((p) => [typeAt(p), p])), kinds = [...placeOf.keys()];
      const rows = yield* sql<{ type: string; id: string; task: string; reads: readonly Read[]; stands: boolean }>`select v.type, v.id, substring(w.task from '^run:[^/]+/(.+)$') as task, w.reads,
          w.stands and v.n = newest(v.type, v.id) as stands
        from version v cross join lateral (select coalesce(jsonb_agg(jsonb_build_object('type', r.on_type, 'id', r.on_id, 'n', r.on_n)), '[]') as reads from rests_on r where r.business = v.business and r.type = v.type and r.id = v.id and r.n = v.n) o
        cross join lateral (select v.task, v.at, o.reads, not exists (select 1 from draft d where d.draft = v.draft and d.task = v.task and d.value::jsonb <> v.value::jsonb) as stands
          union all select d.task, d.at, case when d.draft = v.draft then (select coalesce(jsonb_agg(x), '[]') from jsonb_array_elements(o.reads) x where (x ->> 'type', x ->> 'id') in (select f.type, f.id from drafted_from(d.draft) f)) else draft_reads(d.draft) end, false from draft d
            where d.business = v.business and d.type = v.type and d.id = v.id and (d.draft = v.draft or d.verdict = 'withdrawn' and d.at <= v.at and split_part(d.task, '/', 1) = split_part(v.task, '/', 1))) w
        where v.type in ${sql.in(kinds)} and v.task like 'run:%' and substring(w.task from '^run:[^/]+/(.+)$') in ${sql.in(tasks)} order by w.at, v.n`;
      const last = new Map<string, (typeof rows)[number]>();
      for (const r of rows) { const key = `${r.type}/${r.id} ${r.task}`; last.delete(key); last.set(key, r); }
      const wanted = [...last.values()].flatMap((r) => r.reads);
      const values = wanted.length ? yield* sql<Read & { readonly value: Value }>`select v.type, v.id, v.n, v.value from version v join (select distinct x.type, x.id, x.n from jsonb_to_recordset(${JSON.stringify(wanted)}::text::jsonb) x(type text, id text, n int)) x on x.type = v.type and x.id = v.id and x.n = v.n` : [];
      const read = new Map(values.map((v) => [`${v.type}/${v.id} ${v.n}`, versionOf(v.value)]));
      return [...last.values()].map((r): Rested => ({ place: placeOf.get(r.type)!, id: r.id, task: r.task, ...(r.stands ? { stands: true as const } : {}), on: r.reads.flatMap((x) => { const place = placeOf.get(x.type), was = read.get(`${x.type}/${x.id} ${x.n}`); return place === undefined || was === undefined ? [] : [{ place, id: x.id, read: was }]; }) }));
    })),
    versions: (place, id) => asRun(Effect.gen(function* () {
      const type = typeAt(place), of = (task: string | null) => { const [, by, step] = /^run:([^/]+)\/(.+)$/.exec(task ?? "") ?? []; return { run: by, task: step ?? null }; };
      const kept = yield* sql<{ n: number; task: string | null; value: Value; draft: string | null }>`select n, task, value, draft::text as draft from version where type = ${type} and id = ${id} order by n`;
      const drafts = yield* sql<{ draft: string; task: string | null; value: Value; verdict: string | null; base: number }>`select draft::text as draft, task, value, verdict, base from draft where type = ${type} and id = ${id} and verdict is distinct from 'no' and (verdict is distinct from 'withdrawn' or decided_by is null) order by at`;
      /** The drafts one run wrote over each other before this version, or before the one that waits. One that somebody took back became nothing, so it is not read. */
      const before = (n: number, by: string | undefined, name: string | null) => drafts.filter((d) => d.draft === name || (d.verdict === "withdrawn" && d.base === n && by !== undefined && of(d.task).run === by));
      const live = kept.flatMap((v): readonly Version[] => {
        const from = v.draft === null ? undefined : drafts.find((d) => d.draft === v.draft);
        return [...before(v.n - 1, of(from?.task ?? v.task).run, v.draft).map((d) => ({ task: of(d.task).task, value: d.value })), { task: from ? null : of(v.task).task, value: v.value }];
      });
      const open = drafts.find((d) => d.verdict === null);
      return [...live, ...(open ? before(open.base, of(open.task).run, open.draft).map((d): Version => ({ task: of(d.task).task, value: d.value, waits: true })) : [])];
    })),
    // Whoever holds the key is who answers. The name typed only has to be theirs, said as in a folder (`personMeant` in ../decisions.ts): by id, by name, or by first name.
    meant: (said) => person.via !== null ? Effect.succeed({ why: `an assistant is signed in here for ${person.person}` }) : asRun(sql<{ name: string }>`select name from person where id = ${person.person}`).pipe(Effect.map((rows) => {
      const low = said.trim().toLowerCase(), theirs = rows[0]?.name ?? person.person, name = theirs.toLowerCase();
      return [person.person.toLowerCase(), name, name.split(/\s+/)[0]].includes(low) && low !== "" ? { by: person.person } : { why: `${said} is not who is signed in here. That is ${theirs} (${person.person})` };
    })),
    held: (place, by) => Effect.map(waiting(place), (ds) => ds.filter((d) => by === undefined || d.task?.startsWith(`run:${by}/`) === true).map((d): Rec => ({ id: d.id, value: d.value, held: d.draft }))),
    // The database compares by the versions a write names in `from` (restsOn).
    version: () => Effect.succeed(undefined),
    moved: (place, id) => Effect.gen(function* () {
      const d = (yield* waiting(place)).find((x) => x.id === id);
      return d !== undefined && (yield* newest(d.type, id)) !== d.base;
    }).pipe(Effect.mapError(told)),
    answers: (place, id) => Effect.map(waiting(place), (ds) => ds.filter((d) => d.id === id).map((d) => d.draft)),
    // One draft of a record waits at a time (`one_open_draft`), so none has a rival.
    rivalled: () => false,
    write,
    settle: (place, id, by, withdrawn) => Effect.gen(function* () {
      for (const d of yield* waiting(place)) if (d.id === id) yield* records.withdraw(run, d.draft, withdrawn ? `taken back by ${by} for ${withdrawn.task}` : `answered by ${by}`);
    }).pipe(Effect.mapError(told)),
    walks: true,
    hold: (record) => Effect.asVoid(lock(`record ${record}`, true)),
    answer: (rule) => onRecords(read, dir, rule, runLog),
    text: () => Effect.fail(notYet("reading a raw source")),
    stranger: (name) => Effect.succeed(name === person.person && person.via === null ? null : `${name} is not who is signed in here`),
    lacks: (name, right) => asRun(sql<{ ok: boolean }>`select i_can('approve', '*') as ok`).pipe(Effect.map((rows) => name === person.person && rows[0]?.ok ? null : `${name} may not say yes to this: it needs the right ${right}`)),
    signed: (was, next, by) => Effect.gen(function* () {
      if (by !== person.person || person.via !== null) return { ok: false, error: `only a person approves a decision: ${by} is not who is signed in here` } as const;
      const at = next.status === "decided" ? yield* phase : null, now = next.status === "decided" ? yield* cited(next.reasons) : new Map<string, string>();
      if (next.status === "decided" && at === null) return { ok: false, error: "the business's own record says no phase here, and a decision is signed with the phase it was made in" } as const;
      return { ok: true, result: signedAs(was as Partial<Decision>, next, by, "program", () => ({ phase: at!, shaNow: (ref) => now.get(ref) ?? null })) } as const;
    }).pipe(Effect.catchTag("Refused", (e) => Effect.succeed({ ok: false, error: e.message } as const)), Effect.mapError(told)),
    need: (type, by, today) => Effect.gen(function* () {
      if ((yield* records.list(run, type.id)).length) return;
      const asked = requestFor(type, by, today, (yield* records.list(run, Request.id)).find((r) => r.id === `wants-${type.id}`)?.value);
      const gone = (why: string) => new RecordMissing({ record_type: type.id, request: asked.id, owner: type.function, message: `${type.id} is missing for ${asked.who}: ${why}` });
      if (asked.input === null) return yield* gone(`request ${asked.id} already names this importer`);
      const w = yield* write({ run: by.run, task: by.element, actor: `program:${by.element}` }, REQUESTS, { id: asked.id, value: asked.input }, [], []);
      return yield* gone(w.ok ? `${asked.joined ? "joined" : "raised"} request ${asked.id}` : `the request was not written: ${w.error}`);
    }).pipe(Effect.mapError((e) => (e instanceof RecordMissing ? e : told(e)))),
    subject: (type, place, id) => Effect.map(read(place), (rs) => { const r = rs.find((x) => x.id === id); return r ? { live: isLive(type, r) } : null; }),
    runs: {
      // The engine tries again for as long as the database is away, also to let go of its locks, so nobody would hear from
      // it. The work therefore has a fiber of its own, and is left to end by itself once the database was silent for long.
      within: Effect.fnUntraced(function* (work) {
        const at = yield* Effect.forkDetach(work);
        const silent = Effect.gen(function* () {
          for (let missed = 0; missed < 3;) {
            yield* Effect.sleep("1 second");
            missed = yield* sql`select 1`.pipe(Effect.timeout("3 seconds"), Effect.match({ onSuccess: () => 0, onFailure: () => missed + 1 }));
          }
          return yield* told(null);
        });
        return yield* Effect.raceFirst(Fiber.join(at), silent).pipe(
          Effect.ensuring(Effect.forkDetach(Fiber.interrupt(at))),
          Effect.catchDefect((e) => isLost(e) ? Effect.fail(told(e)) : Effect.die(e)));
      }),
      // Every business here runs every function: which ones it has switched off is not built.
      may: () => Effect.void,
      ended: (line) => Effect.as(asRun(sql`select run_ended(${line.run ?? null}::uuid, ${JSON.stringify(line)}::json)`), line),
      spent: (what) => Effect.asVoid(asRun(sql`insert into cost_entry (business, run, step, attempt, process, engine, model, tokens_in, tokens_out, estimate, request)
        select ${person.business}, ${what.run}::uuid, ${what.step}, 1 + count(*), ${what.process}, ${what.engine}, ${what.model}, ${what.tokens_in ?? null}::bigint, ${what.tokens_out ?? null}::bigint, ${what.estimate ?? false}::boolean, ${what.request ?? null}::text
        from cost_entry where run = ${what.run}::uuid and step = ${what.step}`)),
      costs: (of) => asRun(sql<Pick<CostEntry, "run" | "process" | "step" | "attempt" | "engine" | "model"> & { at: Date; estimate: boolean; request: string | null; tokens_in: string | null; tokens_out: string | null }>`
        select run::text as run, process, step, attempt, engine, model, tokens_in, tokens_out, estimate, request, at from cost_entry where ${of ?? null}::uuid is null or run = ${of ?? null}::uuid order by at, step, attempt`).pipe(
        Effect.map((rows) => rows.map(({ at, estimate, request, tokens_in, tokens_out, ...r }): CostEntry => ({
          ...r, at: at.toISOString(),
          ...(tokens_in === null || tokens_out === null ? { unanswered: true } : { tokens_in: Number(tokens_in), tokens_out: Number(tokens_out), ...(estimate ? { estimate } : {}), ...(request === null ? {} : { request }) }) })))),
      scheduled: false,
      engine,
      claim: (name) => Effect.flatMap(lock(`run ${name}`, false), (held) => held ? Effect.void : Effect.fail(new Refused({ rule: "one-run", message: `another process is running ${name}`, hint: "Wait for it to finish, then run it again." }))),
      standing: (name) => asRun(sql<{ id: string; version: string; waits: never; answer: unknown; again: unknown; rerun: unknown }>`select run::text as id, version, waits, answer, again, rerun from run where name = ${name} and closed is null`).pipe(Effect.map((rows) => rows[0] ?? null)),
      open: (name, version, places, rerun) => asRun(Effect.gen(function* () {
        const [open] = yield* sql<{ id: string }>`select run::text as id from run where name = ${name} and closed is null`;
        if (open) return open.id;
        const reads = [...new Set([...places.map(typeAt), Request.id])];
        yield* sql`insert into run (business, name, version, reads, person, rerun) values (${person.business}, ${name}, ${version}, ${reads as never}, ${person.person}, ${rerun === undefined ? null : json(rerun)})`;
        return (yield* sql<{ id: string }>`select run::text as id from run where name = ${name} and closed is null`)[0]!.id;
      })),
      ran: (id) => asRun(sql<{ line: WorkflowRun }>`select ended as line from run where run::text = ${id} and closed is not null and ended is not null`).pipe(Effect.map((rows) => rows[0]?.line ?? null)),
      began: (name) => asRun(sql<{ at: Date }>`select opened as at from run where name = ${name} and closed is null`).pipe(Effect.map((rows) => (rows[0]?.at ?? new Date(0)).toISOString())),
      waits: (name, on) => onRun(name, sql`waits = ${json(on)}, answer = null`),
      answered: (name, answer) => onRun(name, sql`waits = null, answer = ${json(answer)}`),
      again: (name, again) => onRun(name, sql`again = ${json(again)}`),
      close: (name, id) => Effect.asVoid(asRun(sql`update run set closed = clock_timestamp() where name = ${name} and run = ${id}::uuid`)),
      freed: (on) => Effect.gen(function* () {
        const saw = (on.lines as readonly { readonly wait?: string; readonly saw?: Saw }[]).findLast((l) => l.wait === on.wait)?.saw;
        if (!saw) return null;
        const places = Object.keys(saw.places), now = sawOf(places, yield* seenNow(places), saw.subject).places;
        for (const place of places) for (const k of yield* records.list(run, typeAt(place))) if (k.via === null && now[place]?.[k.id] !== undefined && saw.places[place]?.[k.id] !== now[place][k.id]) return `${place}/${k.id}`;
        return null;
      }).pipe(Effect.orElseSucceed(() => null)),
      news: (on) => Effect.gen(function* () {
        const saw = on.saw as Seen | undefined;
        return saw !== undefined && on.wait.startsWith("confirm/") && seenOf(yield* seenNow(saw.places), saw.subject).digest !== saw.digest;
      }).pipe(Effect.orElseSucceed(() => false)),
      list: () => asRun(sql<{ id: string; name: string; opened: Date; waits: never }>`select run::text as id, name, opened, waits from run where closed is null order by opened`).pipe(
        Effect.map((rows) => rows.map((r) => ({ id: r.id, name: r.name, opened: r.opened.toISOString(), ...(r.waits ? { waits: r.waits } : {}) }))), Effect.orElseSucceed(() => [])),
    },
  };
};

/** The engine that remembers what one run has finished, in the same database under a role of its own. */
const onJobs = (run: string) => jobsEngine(run).pipe(Layer.provide(JobsDatabase), Layer.orDie);

/** Runs work with one signed-in person's records on Postgres as its keeper, for the business their key opens. */
export const onPostgres = Effect.fnUntraced(function* <A, E, R>(token: string, work: (_who: Session) => Effect.Effect<A, E, R>) {
  const records = yield* Records, sql = yield* SqlClient.SqlClient, who = yield* records.connect(token);
  return yield* work(who).pipe(Effect.provideService(Keeper, (dir) => postgresKeeper(records, sql, who, onJobs, dir)));
});
