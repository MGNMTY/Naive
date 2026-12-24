// Runs a function's process (engine/program/program.ts) over records on Postgres.
// Nothing about a run is stored except its answers and which tasks were done for which inputs. What is met, what is
// open and what comes next are worked out from the records on every read, so a stopped run has nothing to recover.

import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { Refused, type SchemaInvalid } from "../../core/effect/errors.ts";
import { type Activity, type Facts, lackOf, mergeOwned, type Program, type Rec, type Task, typesOf } from "../../engine/program/program.ts";
import { typeAt } from "../../engine/program/records.ts";
import { citedUrls, type PageRead, rehash, SourceReader } from "../../engine/program/sources.ts";
import { canon, type Change, type Kept, type Read, Records, type Session, sha256, type Value } from "./records.ts";

/** Where one activity stands, and why. */
export type Standing = { readonly activity: string; readonly title: string; readonly state: "met" | "open" | "waiting"; readonly why: string };
/** The next thing the process needs from whoever is connected. */
export type Next =
  | { readonly do: "write"; readonly task: string; readonly activity: string; readonly ask: string; readonly type: string; readonly only: readonly string[] | null; readonly inputs: Readonly<Record<string, readonly Value[]>>; readonly current: readonly Value[]; readonly notYet: string }
  | { readonly do: "answer"; readonly task: string; readonly activity: string; readonly ask: string; readonly answers: readonly string[]; readonly about: readonly { readonly id: string; readonly n: number; readonly value: Value }[] }
  | { readonly do: "wait for a person"; readonly drafts: readonly { readonly draft: string; readonly type: string; readonly id: string }[] }
  | { readonly do: "nothing"; readonly why: string };
export type View = { readonly next: Next; readonly standing: readonly Standing[]; readonly changedSinceRead: readonly { readonly type: string; readonly id: string; readonly because: string }[] };

type State = { readonly facts: Facts; readonly kept: ReadonlyMap<string, readonly Kept[]>; readonly standing: readonly Standing[] };
type Failure = Refused | SchemaInvalid | SqlError;

const answersOf = (p: Program): readonly string[] => Object.values(p.activities).flatMap((a) => Object.entries(a.tasks).flatMap(([id, t]) => (t.kind === "judge" ? [id] : [])));

/**
 * Every activity's standing: met once its guard holds, its own steps have been done and its exit check passes, taken
 * again until nothing more is met. `undone` names the step still owed: a check can pass on records nobody has looked
 * at for this activity, and that is not the activity being met. Pure.
 */
export const standingOf = (p: Program, base: Facts, undone: (_activity: Activity) => string | null = () => null): { readonly facts: Facts; readonly standing: readonly Standing[] } => {
  const met = new Set<string>();
  const facts: Facts = { ...base, met };
  const whyNot = (a: Activity): string | null => { const c = a.exit.check(facts); return c.ok ? undone(a) : c.why; };
  for (let grew = true; grew;) {
    grew = false;
    for (const [id, a] of Object.entries(p.activities)) if (!met.has(id) && a.entry.holds(facts) && whyNot(a) === null) { met.add(id); grew = true; }
  }
  return { facts, standing: Object.entries(p.activities).map(([id, a]): Standing => {
    if (met.has(id)) return { activity: id, title: a.title, state: "met", why: a.exit.check(facts).why };
    return a.entry.holds(facts) ? { activity: id, title: a.title, state: "open", why: whyNot(a) ?? "" } : { activity: id, title: a.title, state: "waiting", why: `not yet true: ${lackOf(a.entry, facts)}` };
  }) };
};

const read = (p: Program, who: Session, today: string) => Effect.gen(function* () {
  const records = yield* Records, sql = yield* SqlClient.SqlClient;
  const kept = new Map<string, readonly Kept[]>();
  for (const place of typesOf(p)) kept.set(place, yield* records.list(who, typeAt(place)));
  const newest = new Map([...kept.values()].flat().map((k) => [`${k.type}/${k.id}`, k.n]));
  const given = yield* sql<{ task: string; type: string; id: string; n: number; answer: string }>`select task, type, id, n, answer from answer where task in ${sql.in([...answersOf(p), "-"])}`;
  const verdicts = new Map<string, Map<string, string>>();
  for (const g of given) if (newest.get(`${g.type}/${g.id}`) === g.n) verdicts.set(g.task, (verdicts.get(g.task) ?? new Map<string, string>()).set(g.id, g.answer));
  const facts: Facts = { today, met: new Set(), verdicts, records: new Map([...kept].map(([place, ks]) => [place, ks.map((k): Rec => ({ id: k.id, value: k.value }))])) };
  const done = yield* sql<{ task: string; inputs: string }>`select task, inputs from task_done where task in ${sql.in([...Object.values(p.activities).flatMap((a) => Object.keys(a.tasks)), "-"])}`;
  const ever = new Set(done.map((d) => d.task)), exactly = new Set(done.map((d) => `${d.task} ${d.inputs}`));
  const undone = (a: Activity): string | null => {
    for (const [id, t] of Object.entries(a.tasks)) if (t.kind === "generate" ? !ever.has(id) : t.kind === "compute" && !exactly.has(`${id} ${inputsOf(t, { kept })}`)) return `${t.title.charAt(0).toLowerCase()}${t.title.slice(1)} is not done yet`;
    return null;
  };
  return { kept, ...standingOf(p, facts, undone) } satisfies State;
});

/**
 * What a task was given, as one text: the version of every record it reads. A writing task leaves out what it writes
 * itself, or its own answer would ask for it again. A step of code keeps it, because running it again costs nothing.
 */
const inputsOf = (t: Task, s: Pick<State, "kept">): string => {
  const reads = "reads" in t ? t.reads.filter((r) => t.kind === "compute" || !("writes" in t) || r !== t.writes) : [];
  return sha256(canon(reads.map((r) => (s.kept.get(r) ?? []).map((k) => [k.type, k.id, k.n]))));
};
const readsOf = (t: Task, s: State): readonly Read[] => ("reads" in t ? t.reads : []).flatMap((r) => (s.kept.get(r) ?? []).map(({ type, id, n }) => ({ type, id, n })));

const taskOf = (p: Program, id: string): { readonly activity: string; readonly a: Activity; readonly t: Task } | null => {
  for (const [activity, a] of Object.entries(p.activities)) { const t = a.tasks[id]; if (t) return { activity, a, t }; }
  return null;
};

const finish = (who: Session, task: string, inputs: string) => Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`insert into task_done (business, task, inputs, person, via) values (${who.business}, ${task}, ${inputs}, ${who.person}, ${who.via}) on conflict do nothing`;
});

/** Saves the records a step of code worked out, leaving out any it did not change. */
const saveWorked = (who: Session, place: string, s: State, out: readonly Rec[], reads: readonly Read[] | "as before") => Effect.gen(function* () {
  const records = yield* Records, type = typeAt(place), had = new Map((s.kept.get(place) ?? []).map((k) => [k.id, k]));
  const changed = out.filter((r) => canon(r.value) !== canon(had.get(r.id)?.value));
  return yield* Effect.forEach(changed, (r) => records.change(who, { type, id: r.id, base: had.get(r.id)?.n ?? 0, value: r.value, reads }));
});

/** Goes on with a process as far as code can, and says what it needs next and where every activity stands. */
export const next = Effect.fn("process.next")(function* (p: Program, who: Session, today: string): Effect.fn.Return<View, Failure, "naive/Records" | "naive/SourceReader" | SqlClient.SqlClient> {
  const records = yield* Records, pages = yield* SourceReader, sql = yield* SqlClient.SqlClient;
  // Pages are read before the transaction opens, so a slow site never holds the records.
  const seen = new Map<string, PageRead>();
  for (let turn = 0; turn < 100; turn++) {
    const step = yield* records.as(who, Effect.gen(function* () {
      const s = yield* read(p, who, today), open = yield* records.waiting(who);
      const view = (n: Next): View => ({ next: n, standing: s.standing, changedSinceRead: [...s.kept.values()].flat().flatMap((k) => k.shaken.slice(0, 1).map((x) => ({ type: k.type, id: k.id, because: x.type ? `${x.type} ${x.id} was version ${x.was} when this was written and is now ${x.now}` : "a record you may not see has changed" }))) });
      const held: { draft: string; type: string; id: string }[] = [];
      for (const { activity, state, why } of s.standing) {
        if (state !== "open") continue;
        const a = p.activities[activity]!;
        let again: Next | null = null, stopped = false;
        for (const [task, t] of Object.entries(a.tasks)) {
          const inputs = inputsOf(t, s), done = (yield* sql`select 1 from task_done where task = ${task} and inputs = ${inputs}`).length > 0;
          if (t.kind === "generate" || t.kind === "person") {
            const mine = open.filter((d) => d.task === task);
            if (mine.length) { held.push(...mine.map(({ draft, type, id }) => ({ draft, type, id }))); stopped = true; break; }
          }
          if (t.kind === "generate") {
            const ask: Next = { do: "write", task, activity, ask: t.prompt.text, type: typeAt(t.writes), only: t.owns ?? null, notYet: why,
              inputs: Object.fromEntries(t.reads.map((r) => [r, (s.kept.get(r) ?? []).map((k) => k.value)])), current: (s.kept.get(t.writes) ?? []).map((k) => k.value) };
            if (!done) return { view: view(ask) };
            again ??= ask;
          } else if (t.kind === "judge") {
            const about = (s.kept.get(t.judges) ?? []).filter((k) => !s.facts.verdicts.get(task)?.has(k.id));
            if (about.length) return { view: view({ do: "answer", task, activity, ask: t.question.text, answers: t.answers, about: about.map((k) => ({ id: k.id, n: k.n, value: k.value })) }) };
          } else if (t.kind === "sources") {
            const all = t.of.flatMap((place) => (s.kept.get(place) ?? []).map((k) => ({ place, k })));
            const missing = all.flatMap(({ k }) => citedUrls(k.value)).filter((u) => !seen.has(u));
            if (missing.length) return { fetch: [...new Set(missing)] };
            let touched = 0;
            for (const { place, k } of all) { const r = rehash(k.value, seen, today); if (r.touched) { touched++; yield* saveWorked(who, place, s, [{ id: k.id, value: r.value as Value }], "as before"); } }
            if (touched) return { again: true };
          } else if (t.kind === "compute" && !done) {
            yield* saveWorked(who, t.writes, s, t.compute(s.facts), readsOf(t, s));
            yield* finish(who, task, inputsOf(t, yield* read(p, who, today)));
            return { again: true };
          } else if (t.kind === "person") {
            const about = (s.kept.get(t.reads[0]!) ?? []).filter((k) => t.only?.({ id: k.id, value: k.value }, s.facts) ?? true);
            const asked = about.filter((k) => canon({ ...k.value, ...t.confirm }) !== canon(k.value));
            if (asked.length) return { ask: asked.map((k) => ({ type: k.type, id: k.id, base: k.n, value: { ...k.value, ...t.confirm }, reads: "as before" as const, task })) };
          }
        }
        if (!stopped && again) return { view: view(again) };
      }
      if (held.length) return { view: view({ do: "wait for a person", drafts: held }) };
      const left = s.standing.filter((x) => x.state !== "met");
      return { view: view({ do: "nothing", why: left.length ? `nothing here can go on: ${left.map((x) => `${x.activity} ${x.why}`).join("; ")}` : "every activity is met" }) };
    }));
    if ("view" in step && step.view) return step.view;
    if ("fetch" in step && step.fetch) for (const u of step.fetch) seen.set(u, yield* pages.read(u));
    if ("ask" in step && step.ask) for (const d of step.ask) yield* records.change(who, d);
  }
  return yield* new Refused({ rule: "no-end", message: `${p.id} did not settle in 100 steps` });
});

/** Takes the records written for a task. All of them are saved or held, or none is. */
export const write = Effect.fn("process.write")(function* (p: Program, who: Session, today: string, task: string, given: readonly { readonly id: string; readonly value: Value }[]): Effect.fn.Return<readonly Change[], Failure, "naive/Records" | SqlClient.SqlClient> {
  const records = yield* Records, at = taskOf(p, task);
  if (at?.t.kind !== "generate") return yield* new Refused({ rule: "no-task", message: `${p.id} has no writing task ${task}` });
  const t = at.t;
  return yield* records.as(who, Effect.gen(function* () {
    const s = yield* read(p, who, today), here = s.standing.find((x) => x.activity === at.activity)!;
    if (here.state !== "open") return yield* new Refused({ rule: "not-open", message: `${at.activity} is ${here.state}: ${here.why}` });
    const had = new Map((s.kept.get(t.writes) ?? []).map((k) => [k.id, k])), reads = readsOf(t, s);
    const out = yield* Effect.forEach(given, (g) => {
      const now = had.get(g.id), value = t.owns ? mergeOwned(now?.value ?? {}, g.value, t.owns) : g.value;
      return records.change(who, { type: typeAt(t.writes), id: g.id, base: now?.n ?? 0, value, reads, task });
    });
    yield* finish(who, task, inputsOf(t, s));
    return out;
  }));
});

/** Takes the answers to a task's question, each about one exact version. */
export const answer = Effect.fn("process.answer")(function* (p: Program, who: Session, task: string, given: readonly { readonly id: string; readonly n: number; readonly answer: string }[]): Effect.fn.Return<number, Failure, "naive/Records" | SqlClient.SqlClient> {
  const records = yield* Records, sql = yield* SqlClient.SqlClient, at = taskOf(p, task);
  if (at?.t.kind !== "judge") return yield* new Refused({ rule: "no-task", message: `${p.id} has no question ${task}` });
  const t = at.t, odd = given.find((g) => !t.answers.includes(g.answer));
  if (odd) return yield* new Refused({ rule: "not-an-answer", message: `${odd.answer} is not one of ${t.answers.join(", ")}` });
  return yield* records.as(who, Effect.forEach(given, (g) => sql`insert into answer (business, task, type, id, n, answer, person, via) values (${who.business}, ${task}, ${typeAt(t.judges)}, ${g.id}, ${g.n}, ${g.answer}, ${who.person}, ${who.via}) on conflict do nothing`).pipe(Effect.map((x) => x.length)));
});
