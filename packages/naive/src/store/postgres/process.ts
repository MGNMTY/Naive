// Runs a function's process (engine/program/program.ts) over records on Postgres.
// Nothing about a run is stored except its answers and which tasks were done for which inputs. What is met, what is
// open and what comes next are worked out from the records on every read, so a stopped run has nothing to recover.
//
// Code does every step it can by itself. A model only writes or answers what it is asked, through the AI a person
// connects. What a person is asked is never answered for them: it waits as a draft, or for `settle`, which takes a person only.
//
// A step is named by its task. In a process that runs once for each record of a type (`subject`) the name carries that
// record, `6.2.2.2.N1#case-7`, and in a call for one record what the record is about, `4.1.1.1.N1@acme`. Whoever hands in
// work gives back the name they were given.
//
// Not built, and said to whoever asks for the next step: reading a code repository and showing the text of a raw source
// (the tables have no place for a long text), and sending anything outside.

import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { Refused, type SchemaInvalid } from "../../core/effect/errors.ts";
import { type JudgeAnswer, type JudgeQuestion, readAnswer } from "../../core/judge-protocol.ts";
import { type Act, allows, type CreateAct, misnamed, placeOf, raisedElsewhere } from "../../engine/program/acts.ts";
import { type Part, partsOf } from "../../engine/program/intake.ts";
import {
  type Activity, allOf, type Brief, type ComputeTask, type Facts, type GenerateTask, type Labelled, type LabelTask, lackOf, mergeOwned, type PersonTask, type Program, type Rec, type Task, typesOf, unwritten,
} from "../../engine/program/program.ts";
import { idOfFile, typeAt } from "../../engine/program/records.ts";
import { citedUrls, type PageRead, rehash, SourceReader } from "../../engine/program/sources.ts";
import { isLive, ownersOf } from "../../engine/program/subject.ts";
import { isVentureView, viewOf } from "../../engine/venture-views.ts";
import { nowIso } from "../../platform/clock.ts";
import { withoutAccountsIn } from "../../platform/redact.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { resolve as resolveRoute } from "../../records/routes/routes.ts";
import { asFiles, type AsFiles } from "./as-files.ts";
import { canon, type Change, type Draft, type Kept, type Read, Records, type Session, sha256, type Value } from "./records.ts";

/** Where one activity stands, and why. `subject` names the record it stands so for, in a process that runs once for each. */
export type Standing = { readonly activity: string; readonly title: string; readonly state: "met" | "open" | "waiting"; readonly why: string; readonly subject?: string };
type Waiting = { readonly draft: string; readonly type: string; readonly id: string };
/** One record a person is asked about at a step that takes more than a yes, with what they read about it. `rests` goes back with the answer. */
export type AskedOf = { readonly id: string; readonly n: number; readonly value: Value; readonly shows?: string; readonly rests?: string };
/** A question only a person answers (`settle`): the fields they must give with a yes, those they may, and whether a no needs its reason. */
export type Asked = { readonly task: string; readonly activity: string; readonly ask: string; readonly fill: readonly string[]; readonly mayFill: readonly string[]; readonly whyNo: boolean; readonly about: readonly AskedOf[] };
/** The next thing the process needs from whoever is connected. */
export type Next =
  | {
    readonly do: "write"; readonly task: string; readonly activity: string; readonly ask: string; readonly type: string; readonly only: readonly string[] | null; readonly inputs: Readonly<Record<string, unknown>>; readonly current: readonly Value[]; readonly notYet: string;
    /** The records to write, when code worked out which: what each is about, all there is to know for it, and the fields that are settled already. */
    readonly briefs?: readonly { readonly about: string | null; readonly inputs: Readonly<Record<string, unknown>>; readonly settled: readonly string[] }[];
  }
  | { readonly do: "answer"; readonly task: string; readonly activity: string; readonly ask: string; readonly answers: readonly string[]; readonly about: readonly { readonly id: string; readonly n: number; readonly value: Value }[] }
  /** Typed questions about records. Each is answered through `answer` with the answers by question, as JSON. */
  | { readonly do: "label"; readonly task: string; readonly activity: string; readonly ask: string; readonly about: readonly { readonly id: string; readonly n: number; readonly state: unknown; readonly questions: Readonly<Record<string, JudgeQuestion>> }[] }
  | { readonly do: "wait for a person"; readonly drafts: readonly Waiting[]; readonly asks: readonly Asked[] }
  | { readonly do: "nothing"; readonly why: string };
export type View = { readonly next: Next; readonly standing: readonly Standing[]; readonly changedSinceRead: readonly { readonly type: string; readonly id: string; readonly because: string }[] };
type Failure = Refused | SchemaInvalid | SqlError;
type Needs = "naive/Records" | SqlClient.SqlClient;
const refuse = (rule: string, message: string) => new Refused({ rule, message });

/** What part of a process one pass works on: all of it, what makes its subjects, one subject's own part, or one task called for one record. */
type Scope = { readonly run: "intake" | "subject"; readonly subject: string | null; readonly about?: string };
const WHOLE: Scope = { run: "intake", subject: null };
const nameOf = (task: string, s: Scope): string => (s.about !== undefined ? `${task}@${s.about}` : s.subject !== null ? `${task}#${s.subject}` : task);
const scopeOf = (name: string): { readonly task: string; readonly scope: Scope } => {
  const at = name.search(/[#@]/), task = at < 0 ? name : name.slice(0, at), rest = name.slice(at + 1);
  return { task, scope: at < 0 ? WHOLE : name[at] === "#" ? { run: "subject", subject: rest } : { run: "intake", subject: null, about: rest } };
};
const taskOf = (p: Program, id: string): { readonly activity: string; readonly a: Activity; readonly t: Task } | null => {
  for (const [activity, a] of Object.entries(p.activities)) { const t = a.tasks[id]; if (t) return { activity, a, t }; }
  return null;
};

/** Everything a pass reads, once: the records, what was answered and done, the drafts that wait and the ones a person turned down. */
type Loaded = {
  readonly today: string;
  readonly kept: ReadonlyMap<string, readonly Kept[]>;
  /** Answers about the newest version, by task and record, and every task that was ever answered. */
  readonly verdicts: ReadonlyMap<string, ReadonlyMap<string, string>>; readonly answered: ReadonlySet<string>;
  /** The inputs each step was done for, by its name. */
  readonly done: ReadonlyMap<string, ReadonlySet<string>>;
  readonly open: readonly Draft[];
  /** Who said no to what a task asked or wrote about the newest version of a record, by `task/id`. */
  readonly no: ReadonlyMap<string, string>;
  readonly files: AsFiles | null;
};
type State = Loaded & { readonly scope: Scope; readonly facts: Facts; readonly parts: readonly Part[]; readonly standing: readonly Standing[] };

/** The record a fact shows. A view of the venture record has the view's name as its id, because no record of its own holds it. */
const recOf = (place: string, k: Kept): Rec => ({ id: k.type === typeAt(place) ? k.id : typeAt(place), value: k.value });

const load = Effect.fnUntraced(function* (p: Program, who: Session, today: string): Effect.fn.Return<Loaded, Failure, Needs> {
  const records = yield* Records, sql = yield* SqlClient.SqlClient, tasks = Object.values(p.activities).flatMap((a) => Object.keys(a.tasks));
  const kept = new Map<string, readonly Kept[]>();
  for (const place of new Set([...typesOf(p), ...(p.subject ? [placeOf(p.subject)] : [])])) {
    const type = typeAt(place);
    kept.set(place, isVentureView(type) ? (yield* records.list(who, "venture")).slice(0, 1).flatMap((k) => { const value = viewOf(type, k.value); return Object.keys(value).length ? [{ ...k, value }] : []; }) : yield* records.list(who, type));
  }
  const newest = new Map([...kept.values()].flat().map((k) => [`${k.type}/${k.id}`, k.n])), isNewest = (x: Read) => newest.get(`${x.type}/${x.id}`) === x.n;
  const given = yield* sql<Read & { task: string; answer: string; person: string }>`select task, type, id, n, answer, person from answer where task in ${sql.in([...tasks, "-"])}`;
  const turned = yield* sql<Read & { task: string; why: string | null; by: string }>`select task, type, id, base as n, why, decided_by as by from draft where verdict = 'no' and split_part(split_part(task, '#', 1), '@', 1) in ${sql.in([...tasks, "-"])} order by decided_at`;
  const verdicts = new Map<string, Map<string, string>>(), no = new Map<string, string>(), asks = new Set(tasks.filter((id) => taskOf(p, id)!.t.kind === "person"));
  for (const g of given) if (isNewest(g)) {
    if (asks.has(g.task)) no.set(`${g.task}/${g.id}`, `${g.person} said no to ${g.id}${g.answer ? `: ${g.answer}` : ""}`);
    else verdicts.set(g.task, (verdicts.get(g.task) ?? new Map<string, string>()).set(g.id, g.answer));
  }
  for (const t of turned) if ((newest.get(`${t.type}/${t.id}`) ?? 0) === t.n) no.set(`${scopeOf(t.task).task}/${t.id}`, `${t.by} said no to ${t.id}${t.why ? `: ${t.why}` : ""}`);
  const done = new Map<string, Set<string>>();
  for (const d of yield* sql<{ task: string; inputs: string }>`select task, inputs from task_done where split_part(split_part(task, '#', 1), '@', 1) in ${sql.in([...tasks, "-"])}`) done.set(d.task, (done.get(d.task) ?? new Set<string>()).add(d.inputs));
  // Rules read files. They are laid out only for a process with a rule that can be reached.
  const ruled = Object.values(p.activities).some((a) => a.entry !== unwritten && ((a.when?.length ?? 0) > 0 || Object.values(a.tasks).some((t) => t.kind === "rule")));
  return { today, kept, verdicts, answered: new Set(given.map((g) => g.task)), done, no, open: yield* records.waiting(who), files: ruled ? yield* asFiles(who) : null };
});

const mine = (s: Pick<State, "kept">, place: string): readonly Kept[] => s.kept.get(place) ?? [];
/** What a record is about to a create act: the field the act names. Pure. */
const aboutOf = (act: CreateAct, r: Rec): string => (act.about === "id" ? r.id : String(r.value[act.about] ?? ""));
const isAbout = (about: string | null | undefined, act: Act | undefined, r: Rec): boolean => about === undefined || about === null || (act?.act === "create" ? aboutOf(act, r) : r.id) === about;
/** Whose a record is: this pass's own subject's, another's, or nobody's. Everything is ours in a process without subjects. Pure. */
const whose = (p: Program, scope: Scope, place: string, r: Rec): "ours" | "another" | "none" => {
  if (!p.subject || scope.subject === null) return "ours";
  const owners = ownersOf(p.subject, typeAt(place), r);
  return owners.has(scope.subject) ? "ours" : owners.size ? "another" : "none";
};

/** The records a writing task is asked for now, worked out by its own rule, and null when it is asked once for whatever it finds. Pure. */
const briefsOf = (p: Program, t: GenerateTask, s: Pick<State, "kept" | "facts" | "scope">): readonly Brief[] | null => t.each?.(s.facts).filter((b) => (s.scope.about === undefined || b.about === undefined || b.about === s.scope.about)
  && whose(p, s.scope, t.writes, { id: b.about ?? "", value: { ...mine(s, t.writes).find((k) => k.id === b.about)?.value, ...b.fixed } }) !== "another") ?? null;
const briefKey = (b: Brief): string => `${b.about ?? ""} ${sha256(canon(b))}`;

/**
 * What a task was given, as one text: the version of every record it reads. A writing task leaves out what it writes
 * itself, or its own answer would ask for it again. A step of code keeps it, because running it again costs nothing.
 */
const inputsOf = (t: Task, s: Pick<State, "kept" | "facts">): string => {
  const reads = "reads" in t ? t.reads.filter((r) => t.kind === "compute" || !("writes" in t) || r !== t.writes) : [];
  return sha256(canon([...reads.map((r) => mine(s, r).map((k) => [k.type, k.id, k.n])), ...(t.kind === "compute" && s.facts.others ? [s.facts.others] : [])]));
};
const readsOf = (t: Task, s: Pick<State, "kept">): readonly Read[] => ("reads" in t ? t.reads : []).flatMap((r) => mine(s, r).map(({ type, id, n }) => ({ type, id, n })));

/** Whether a person's yes to a task needs nothing but the yes, so a draft can carry it as it will stand. Pure. */
const isPlain = (t: PersonTask): boolean => typeof t.confirm !== "function" && !t.fill?.length && !t.mayFill?.length && !t.reject && !t.refuses && !t.puts?.length && !t.right && !t.whyNo && !t.restsOn;
/** The records a person task still waits on: those it picks, that do not say yes already and that nobody said no to as they stand. Pure. */
const waitingOn = (p: Program, tid: string, t: PersonTask, s: Pick<State, "kept" | "facts" | "no" | "scope">): readonly Kept[] => mine(s, t.writes).filter((k) => {
  const r = recOf(t.writes, k), said = typeof t.confirm !== "function" && canon({ ...k.value, ...t.confirm }) === canon(k.value) && (t.fill ?? []).every((f) => (k.value[f] ?? null) !== null);
  return !said && !s.no.has(`${tid}/${k.id}`) && whose(p, s.scope, t.writes, r) === "ours" && (t.only?.(r, s.facts) ?? true);
});
/** The records a label task still has to be answered for. Pure. */
const unlabelled = (p: Program, tid: string, t: LabelTask, s: Pick<State, "kept" | "facts" | "scope">): readonly Kept[] =>
  mine(s, t.writes).filter((k) => { const r = recOf(t.writes, k); return !s.facts.verdicts.get(tid)?.has(k.id) && whose(p, s.scope, t.writes, r) === "ours" && t.only(r, s.facts); });

type Ruling = { readonly holds: boolean | null; readonly why: string };
/** What each hand-written rule of these parts answers, by task, or by activity and place for the tests that say whether it is needed. Null when it could not be read. */
const rulingsOf = Effect.fnUntraced(function* (p: Program, parts: readonly Part[], who: Session, scope: Scope, files: AsFiles | null) {
  const out = new Map<string, Ruling>();
  if (!files) return out;
  const ask = <E extends { readonly message: string }>(step: string, run: Effect.Effect<Ruling, E, "kernel/Files">) => run.pipe(Effect.provide(files.layer),
    Effect.catch((e) => Effect.succeed<Ruling>({ holds: null, why: e.message })),
    Effect.map((r): Ruling => { const shut = files.hidden(); return shut.length ? { holds: null, why: `it reads ${shut.join(" and ")} records, which ${who.person} may not` } : r; }),
    Effect.map((r) => out.set(step, r)));
  for (const { id, tasks } of parts) {
    const a = p.activities[id]!, given = (step: string) => ({ dir: files.dir, workflow: p.id, run: "", step, ...(scope.subject === null ? {} : { subject: scope.subject }) });
    if (a.entry === unwritten) continue;
    for (const [n, w] of (a.when ?? []).entries()) yield* ask(`${id}/${n}`, w.run(given(id)));
    for (const tid of tasks) { const t = a.tasks[tid]!; if (t.kind === "rule") yield* ask(tid, t.code.run(given(tid)).pipe(Effect.map((r) => ({ holds: r.ok, why: r.why })))); }
  }
  return out;
});

const lower = (s: string): string => `${s.charAt(0).toLowerCase()}${s.slice(1)}`;
/** The step an activity still owes, though its exit check may pass on records nobody has looked at for it. Pure. */
const owedBy = (p: Program, tasks: readonly (readonly [string, Task])[], s: Pick<State, "kept" | "facts" | "done" | "answered" | "no" | "scope">, rulings: ReadonlyMap<string, Ruling>): string | null => {
  for (const [tid, t] of tasks) {
    const done = s.done.get(nameOf(tid, s.scope)) ?? new Set<string>(), briefs = t.kind === "generate" ? briefsOf(p, t, s) : null, title = lower(t.title);
    if (t.kind === "generate" && (briefs ? briefs.some((b) => ![...done].some((d) => d.startsWith(`${b.about ?? ""} `))) : !done.size)) return `${title} is not done yet`;
    if (t.kind === "compute" && !done.has(inputsOf(t, s))) return `${title} is not done yet`;
    if (t.kind === "judge" && !s.answered.has(tid) && mine(s, t.judges).length) return `${title} is not answered yet`;
    if (t.kind === "label" && unlabelled(p, tid, t, s).length) return `${title} is not answered yet`;
    if (t.kind === "person" && waitingOn(p, tid, t, s).length) return `${title} waits for a person`;
    const r = t.kind === "rule" ? rulings.get(tid) : undefined;
    if (r && r.holds !== true) return r.holds === null ? `${title} could not be checked: ${r.why}` : r.why;
  }
  return null;
};

/**
 * Every activity's standing: met once its guard holds, its own steps have been done and its exit check passes, or once a
 * rule says it is not needed, taken again until nothing more is met. The part that only makes a subject is held to its
 * own tasks' checks, because each subject's own part finishes the activity. Pure.
 */
const standingOf = (p: Program, scope: Scope, parts: readonly Part[], base: Facts, s: Loaded, rulings: ReadonlyMap<string, Ruling>): { readonly facts: Facts; readonly standing: readonly Standing[] } => {
  const met = new Map<string, string>(), facts: Facts = { ...base, met: new Set() }, seen = { ...s, facts, scope };
  /** The first test of an activity that does not hold, or could not be read. */
  const unneeded = (id: string, a: Activity): Ruling | undefined => (a.when ?? []).map((_, n) => rulings.get(`${id}/${n}`)).find((r) => r && r.holds !== true);
  const lacks = ({ id, tasks, finishes }: Part): { readonly why: string; readonly ok: boolean } => {
    const a = p.activities[id]!, own = tasks.map((tid) => [tid, a.tasks[tid]!] as const), test = unneeded(id, a);
    if (test) return test.holds === false ? { ok: true, why: `not needed now: ${test.why}` } : { ok: false, why: `whether it is needed could not be told: ${test.why}` };
    const c = (finishes ? a.exit : allOf(...own.flatMap(([, t]) => ("check" in t && t.check ? [t.check] : [])))).check(facts), owed = c.ok ? owedBy(p, own, seen, rulings) : null;
    const nos = own.flatMap(([tid]) => [...s.no].flatMap(([at, why]) => (at.startsWith(`${tid}/`) ? [why] : [])));
    const left = own.flatMap(([, t]) => (t.kind === "hole" || t.kind === "send" || t.kind === "repository" ? [t.title] : []));
    if (!c.ok || owed) return { ok: false, why: [c.ok ? owed! : c.why, ...nos].join("; ") };
    return { ok: true, why: `${c.why}${left.length ? `; a step of it is not built and was not done: ${left.join(", ")}` : ""}` };
  };
  for (let grew = true; grew;) {
    grew = false;
    for (const part of parts) if (!met.has(part.id) && p.activities[part.id]!.entry.holds(facts)) { const l = lacks(part); if (l.ok) { met.set(part.id, l.why); (facts.met as Set<string>).add(part.id); grew = true; } }
  }
  return { facts, standing: parts.map((part): Standing => {
    const a = p.activities[part.id]!, at = { activity: part.id, title: a.title, ...(scope.subject === null ? {} : { subject: scope.subject }) }, why = met.get(part.id);
    if (why !== undefined) return { ...at, state: "met", why };
    return a.entry.holds(facts) ? { ...at, state: "open", why: lacks(part).why } : { ...at, state: "waiting", why: `not yet true: ${lackOf(a.entry, facts)}` };
  }) };
};

/** What one pass sees: of its subject's type only its own record, with the others beside it. */
const seenIn = Effect.fnUntraced(function* (p: Program, who: Session, all: Loaded, scope: Scope): Effect.fn.Return<State> {
  const place = p.subject && scope.subject !== null ? placeOf(p.subject) : null, same = place === null ? [] : mine(all, place), own = same.filter((k) => k.id === scope.subject);
  const kept = place === null ? all.kept : new Map(all.kept).set(place, own), parts = partsOf(p, scope.run);
  const base: Facts = {
    today: all.today, met: new Set(), verdicts: all.verdicts, records: new Map([...kept].map(([at, ks]) => [at, ks.map((k) => recOf(at, k))])),
    ...(scope.about === undefined ? {} : { about: scope.about }), ...(place !== null && own[0] ? { subject: recOf(place, own[0]), others: same.filter((k) => k.id !== scope.subject).map((k) => recOf(place, k)) } : {}),
  };
  const s: Loaded = { ...all, kept }, rulings = scope.about === undefined ? yield* rulingsOf(p, parts, who, scope, all.files) : new Map<string, Ruling>();
  return { ...s, scope, parts, ...(scope.about === undefined ? standingOf(p, scope, parts, base, s, rulings) : { facts: base, standing: [] }) };
});

/** Every pass a process owes now: all of it, or what makes its subjects and then each one that has not ended. Pure. */
const scopesOf = (p: Program, all: Loaded): readonly Scope[] => {
  const type = p.subject;
  if (!type) return [WHOLE];
  const place = placeOf(type);
  return [...(partsOf(p, "intake").length ? [WHOLE] : []), ...mine(all, place).filter((k) => p.evenEnded || isLive(type, recOf(place, k))).map((k): Scope => ({ run: "subject", subject: k.id }))];
};

const finish = Effect.fnUntraced(function* (who: Session, name: string, inputs: string) {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`insert into task_done (business, task, inputs, person, via) values (${who.business}, ${name}, ${inputs}, ${who.person}, ${who.via}) on conflict do nothing`;
});
const say = Effect.fnUntraced(function* (who: Session, task: string, about: Read, words: string) {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`insert into answer (business, task, type, id, n, answer, person, via) values (${who.business}, ${task}, ${about.type}, ${about.id}, ${about.n}, ${words}, ${who.person}, ${who.via}) on conflict do nothing`;
});

/** The one id a place's record can have, when it keeps a single record, such as the problem. */
const only = new Map<string, string | null>();
const onlyIdAt = (place: string): string | null => {
  const had = only.get(place);
  if (had !== undefined) return had;
  const files = resolveRoute(place).r?.files ?? [], id = files.length && files.every((f) => !f.includes("/*")) ? idOfFile(files[0]!) : null;
  only.set(place, id);
  return id;
};

/** One record of a task, held to the task's act and saved or kept as a draft. A record the act leaves as it stands is not written. */
const put = Effect.fnUntraced(function* (who: Session, name: string, place: string, act: Act | undefined, r: Rec, s: State, reads: readonly Read[] | "as before") {
  const records = yield* Records, type = typeAt(place), had = mine(s, place);
  if (isVentureView(type)) return yield* refuse("person-only", `${place} is a part of the venture record, which only a person changes`);
  if (typeof r.value["id"] === "string" && r.value["id"] !== r.id) return yield* refuse("one-id", `the record's id is ${r.value["id"]} and it would be kept as ${r.id}`);
  const now = had.find((k) => k.id === r.id) ?? (act?.act === "create" ? had.find((k) => aboutOf(act, recOf(place, k)) === aboutOf(act, r)) : undefined);
  const stranger = misnamed(act, r.id) ?? raisedElsewhere(act, now?.value, scopeOf(name).task);
  if (stranger) return yield* refuse("task-act", stranger);
  const may = act ? allows(act, now?.value ?? null, r.value) : ({ go: "write" } as const);
  if (may.go === "refuse") return yield* refuse("task-act", may.why);
  if (now && (may.go === "there-already" || canon(now.value) === canon(r.value))) return { unchanged: { type, id: now.id, n: now.n } } satisfies Change;
  return yield* records.change(who, { type, id: r.id, base: now?.n ?? 0, value: r.value, reads, task: name });
});

/** Writes what a step of code worked out, and marks the step done for what it read. A record with a draft that waits is left until a person has answered. */
const compute = Effect.fnUntraced(function* (p: Program, who: Session, name: string, t: ComputeTask, s: State) {
  const type = typeAt(t.writes), out: Change[] = [];
  for (const r of t.compute(s.facts)) {
    const of = whose(p, s.scope, t.writes, r);
    if (of === "another" || !isAbout(s.scope.about, t.act, r) || s.open.some((d) => d.type === type && d.id === r.id)) continue;
    if (of === "none" && !mine(s, t.writes).some((k) => k.id === r.id)) return yield* refuse("task-subject", `${r.id} does not name ${p.subject!.id} ${s.scope.subject}, which is all this step is for`);
    out.push(yield* put(who, name, t.writes, t.act, r, s, readsOf(t, s)));
  }
  // What it wrote may be among what it reads, so the step is marked for the records as it leaves them.
  yield* finish(who, name, inputsOf(t, yield* seenIn(p, who, yield* load(p, who, s.today), s.scope)));
  return out;
});

/** Writes what the answers about one record settle, and the verdict with it, about the version it leaves. */
const labelled = Effect.fnUntraced(function* (who: Session, tid: string, t: LabelTask, k: Kept, d: Labelled, s: State) {
  const c = yield* put(who, nameOf(tid, s.scope), t.writes, t.act, { id: k.id, value: mergeOwned(k.value, d.value, t.owns) }, s, readsOf(t, s));
  yield* say(who, tid, "saved" in c ? c.saved : { type: k.type, id: k.id, n: k.n }, d.verdict);
  return c;
});

const asksToWrite = (p: Program, activity: string, tid: string, t: GenerateTask, s: State, notYet: string, briefs: readonly Brief[] | null): Next => ({
  do: "write", task: nameOf(tid, s.scope), activity, ask: t.prompt.text, type: typeAt(t.writes), only: t.fills ?? t.owns ?? null, notYet,
  // A task that names what each record needs shows that and no more, so nobody sees another customer's records.
  ...(briefs ? { inputs: {}, current: mine(s, t.writes).filter((k) => briefs.some((b) => b.about === undefined || b.about === k.id)).map((k) => k.value), briefs: briefs.map((b) => ({ about: b.about ?? null, inputs: b.inputs, settled: Object.keys(b.fixed ?? {}) })) }
    : { inputs: Object.fromEntries(t.reads.map((r) => [r, mine(s, r).map((k) => k.value)])), current: mine(s, t.writes).map((k) => k.value) }),
});

/** What one pass came to: something to say, pages to read, a change that calls for another look, or nothing but what waits. */
type Step = { readonly say: Next } | { readonly fetch: readonly string[] } | { readonly again: true } | { readonly drafts: readonly Waiting[]; readonly asks: readonly Asked[]; readonly cannot: readonly string[] };

/** Goes on with one pass as far as code can. A step that waits for a person holds the rest of its own activity and nothing else. */
const pass = Effect.fnUntraced(function* (p: Program, who: Session, s: State, seen: ReadonlyMap<string, PageRead>): Effect.fn.Return<Step, Failure, Needs> {
  const sql = yield* SqlClient.SqlClient, drafts: Waiting[] = [], asks: Asked[] = [], cannot: string[] = [];
  for (const { activity, state, why } of s.standing) {
    if (state !== "open") continue;
    const a = p.activities[activity]!, part = s.parts.find((x) => x.id === activity)!;
    let again: Next | null = null, stopped = false;
    for (const task of part.tasks) {
      const t = a.tasks[task]!, name = nameOf(task, s.scope), done = s.done.get(name) ?? new Set<string>(), waits = s.open.filter((d) => d.task === name);
      if (waits.length) { drafts.push(...waits.map(({ draft, type, id }) => ({ draft, type, id }))); stopped = true; break; }
      if (t.kind === "generate") {
        if (t.texts?.(s.facts).length) { cannot.push(`${activity} needs the text of a raw source, and the tables keep no texts yet`); stopped = true; break; }
        const briefs = briefsOf(p, t, s), due = briefs?.filter((b) => !done.has(briefKey(b))) ?? null;
        if (due ? due.length : !done.has(inputsOf(t, s))) return { say: asksToWrite(p, activity, task, t, s, why, due) };
        if (!briefs || briefs.length) again ??= asksToWrite(p, activity, task, t, s, why, briefs);
      } else if (t.kind === "judge") {
        const about = mine(s, t.judges).filter((k) => !s.facts.verdicts.get(task)?.has(k.id) && whose(p, s.scope, t.judges, recOf(t.judges, k)) === "ours");
        if (about.length) return { say: { do: "answer", task: name, activity, ask: t.question.text, answers: t.answers, about: about.map((k) => ({ id: k.id, n: k.n, value: k.value })) } };
      } else if (t.kind === "label") {
        const left: Kept[] = [];
        for (const k of unlabelled(p, task, t, s)) { const known = t.settle?.(recOf(t.writes, k), s.facts); if (known) { yield* labelled(who, task, t, k, known, s); return { again: true }; } left.push(k); }
        if (left.length) return { say: { do: "label", task: name, activity, ask: t.title, about: left.map((k) => ({ id: k.id, n: k.n, ...withoutAccountsIn(t.ask(recOf(t.writes, k), s.facts)) })) } };
      } else if (t.kind === "sources") {
        const all = t.of.flatMap((place) => mine(s, place).filter((k) => { const r = recOf(place, k); return whose(p, s.scope, place, r) === "ours" && (t.only?.(r, s.facts) ?? true); }).map((k) => ({ place, k })));
        const missing = all.flatMap(({ k }) => citedUrls(k.value)).filter((u) => !seen.has(u));
        if (missing.length) return { fetch: [...new Set(missing)] };
        let touched = 0;
        for (const { place, k } of all) {
          const r = rehash(k.value, seen, s.today);
          if (!r.touched || s.open.some((d) => d.type === k.type && d.id === k.id)) continue;
          touched++;
          yield* put(who, name, place, t.acts?.find((x) => x.place === place), { id: k.id, value: r.value as Value }, s, "as before");
        }
        if (touched) return { again: true };
      } else if (t.kind === "compute" && !done.has(inputsOf(t, s))) {
        yield* compute(p, who, name, t, s);
        return { again: true };
      } else if (t.kind === "person") {
        const about = waitingOn(p, task, t, s);
        if (!about.length) continue;
        stopped = true;
        if (!isPlain(t)) {
          asks.push({ task: name, activity, ask: t.asks.text, fill: t.fill ?? [], mayFill: t.mayFill ?? [], whyNo: t.whyNo ?? false,
            about: about.map((k) => { const r = recOf(t.writes, k); return { id: k.id, n: k.n, value: k.value, ...(t.shows ? { shows: t.shows(r, s.facts) } : {}), ...(t.restsOn ? { rests: sha256(t.restsOn(r, s.facts)) } : {}) }; }) });
          break;
        }
        // Whatever its type asks for, what a person is asked waits as a draft, so an AI that goes on never says yes for them.
        let asked = 0;
        for (const k of about) {
          const there = s.open.find((d) => d.type === k.type && d.id === k.id);
          if (there) { drafts.push({ draft: there.draft, type: k.type, id: k.id }); continue; }
          asked++;
          yield* sql`insert into draft (business, type, id, task, base, value, reads, person, via) values (${who.business}, ${k.type}, ${k.id}, ${name}, ${k.n}, ${JSON.stringify({ ...k.value, ...t.confirm })}::text::jsonb, ${JSON.stringify([{ type: k.type, id: k.id, n: k.n }])}::text::jsonb, ${who.person}, ${who.via})`;
        }
        if (asked) return { again: true };
        break;
      } else if (t.kind === "repository" && t.from(s.facts)) { cannot.push(`${activity} reads a code repository, and the tables keep no texts yet`); stopped = true; break; }
    }
    if (!stopped && again) return { say: again };
  }
  return { drafts, asks, cannot };
});

/** Goes on with a process as far as code can, and says what it needs next and where every activity stands. */
export const next = Effect.fn("process.next")(function* (p: Program, who: Session, today: string): Effect.fn.Return<View, Failure, "naive/SourceReader" | Needs> {
  const records = yield* Records, pages = yield* SourceReader;
  // Pages are read before the transaction opens, so a slow site never holds the records.
  const seen = new Map<string, PageRead>();
  for (let turn = 0; turn < 1000; turn++) {
    const step = yield* records.as(who, Effect.gen(function* () {
      const all = yield* load(p, who, today), standing: Standing[] = [], drafts: Waiting[] = [], asks: Asked[] = [], cannot: string[] = [];
      const shaken = [...all.kept.values()].flat().flatMap((k) => k.shaken.slice(0, 1).map((x) => ({ type: k.type, id: k.id, because: x.type ? `${x.type} ${x.id} was version ${x.was} when this was written and is now ${x.now}` : "a record you may not see has changed" })));
      const view = (n: Next): View => ({ next: n, standing, changedSinceRead: shaken });
      for (const scope of scopesOf(p, all)) {
        const s = yield* seenIn(p, who, all, scope), got = yield* pass(p, who, s, seen);
        standing.push(...s.standing);
        if ("say" in got) return { view: view(got.say) };
        if ("fetch" in got || "again" in got) return got;
        drafts.push(...got.drafts); asks.push(...got.asks); cannot.push(...got.cannot);
      }
      if (drafts.length || asks.length) return { view: view({ do: "wait for a person", drafts, asks }) };
      const left = standing.filter((x) => x.state !== "met").map((x) => `${x.activity}${x.subject ? ` for ${x.subject}` : ""} ${x.why}`);
      return { view: view({ do: "nothing", why: left.length || cannot.length ? `nothing here can go on: ${[...cannot, ...left].join("; ")}` : standing.length ? "every activity is met" : `there is no ${p.subject?.id ?? "activity"} to work on` }) };
    }));
    if ("view" in step) return step.view;
    if ("fetch" in step) for (const u of step.fetch) seen.set(u, yield* pages.read(u));
  }
  return yield* refuse("no-end", `${p.id} did not settle in 1000 steps`);
});

/** The state a hand-in is judged by, and its task, refused unless that task's activity is open now. */
const standingFor = Effect.fnUntraced(function* (p: Program, who: Session, today: string, name: string): Effect.fn.Return<{ readonly tid: string; readonly t: Task; readonly s: State }, Failure, Needs> {
  const { task, scope } = scopeOf(name), at = taskOf(p, task);
  if (!at) return yield* refuse("no-task", `${p.id} has no step ${name}`);
  const s = yield* seenIn(p, who, yield* load(p, who, today), scope);
  if (scope.about !== undefined) return { tid: task, t: at.t, s };
  const here = s.standing.find((x) => x.activity === at.activity);
  if (!here || (p.subject && scope.subject !== null && !s.facts.subject)) return yield* refuse("not-open", `${name} is no step of ${p.id} now`);
  if (here.state !== "open") return yield* refuse("not-open", `${at.activity} is ${here.state}: ${here.why}`);
  return { tid: task, t: at.t, s };
});

/** Takes the records written for a task. All of them are saved or held, or none is. */
export const write = Effect.fn("process.write")(function* (p: Program, who: Session, today: string, name: string, given: readonly { readonly id: string; readonly value: Value }[]): Effect.fn.Return<readonly Change[], Failure, Needs> {
  const records = yield* Records;
  if (taskOf(p, scopeOf(name).task)?.t.kind !== "generate") return yield* refuse("no-task", `${p.id} has no writing task ${name}`);
  return yield* records.as(who, Effect.gen(function* () {
    const { t: task, s } = yield* standingFor(p, who, today, name), t = task as GenerateTask, briefs = briefsOf(p, t, s), had = mine(s, t.writes), one = onlyIdAt(t.writes);
    const used = new Set<Brief>();
    const all: Rec[] = [];
    for (const g of given) {
      // Only the fields the task gives a model are taken from it, and what code settled goes over what it said.
      const said = t.fills ? Object.fromEntries(Object.entries(g.value).filter(([k]) => t.fills!.includes(k))) : g.value, id = one ?? g.id;
      const brief = briefs?.find((b) => isAbout(b.about, t.act, { id, value: { ...said, ...b.fixed } }));
      if (briefs && !brief) return yield* refuse("not-asked", `${id} is not one of the records asked for: ${briefs.map((b) => b.about ?? "any").join(", ") || "none"}`);
      if (brief) used.add(brief);
      const value = { ...said, ...brief?.fixed }, was = had.find((k) => k.id === id);
      all.push({ id, value: t.owns && was ? mergeOwned(was.value, value, t.owns) : value });
    }
    for (const r of all) {
      const wrong = !isAbout(s.scope.about, t.act, r) ? `it is not about ${s.scope.about}` : whose(p, s.scope, t.writes, r) !== "ours" ? `it does not name ${p.subject!.id} ${s.scope.subject}, which is all this step is for` : t.refuse?.(r, s.facts, all) ?? null;
      if (wrong) return yield* refuse("task-refused", `${r.id}: ${wrong}`);
    }
    const finished = all.map((r) => t.finish?.(r, s.facts, all) ?? r), reads = readsOf(t, s);
    const out = yield* Effect.forEach(finished, (r) => put(who, name, t.writes, t.act, r, s, reads));
    if (s.scope.about !== undefined && t.check) {
      const c = t.check.check((yield* seenIn(p, who, yield* load(p, who, today), s.scope)).facts);
      if (!c.ok && !out.some((x) => "waits" in x)) return yield* refuse("task-check", c.why);
    }
    // Handing in nothing says there is nothing to write, which settles every record that was asked for.
    for (const inputs of briefs ? (given.length ? [...used] : briefs).map(briefKey) : [inputsOf(t, s)]) yield* finish(who, name, inputs);
    return out;
  }));
});

/** The answers to a label task's typed questions about one record, read against the questions, or what is wrong with them. Pure. */
const readAnswers = (questions: Readonly<Record<string, JudgeQuestion>>, text: string): { readonly answers: Readonly<Record<string, JudgeAnswer>> } | { readonly wrong: string } => {
  let said: unknown;
  try { said = JSON.parse(text); } catch { return { wrong: "its answer is not JSON" }; }
  if (said === null || typeof said !== "object" || Array.isArray(said)) return { wrong: "its answer is not an object of answers by question" };
  const read = Object.entries(said).map(([k, a]) => [k, questions[k] ? readAnswer(questions[k], a) : null] as const), odd = read.filter(([, a]) => a === null).map(([k]) => k);
  return odd.length ? { wrong: `${odd.join(", ")} ${odd.length === 1 ? "does" : "do"} not fit the question` } : { answers: Object.fromEntries(read) as Record<string, JudgeAnswer> };
};

/** Takes the answers to a task's question, each about one exact version. A label task's answer is its answers by question, as JSON, and code decides what they settle. */
export const answer = Effect.fn("process.answer")(function* (p: Program, who: Session, name: string, given: readonly { readonly id: string; readonly n: number; readonly answer: string }[], today = nowIso().slice(0, 10)): Effect.fn.Return<number, Failure, Needs> {
  const records = yield* Records, tid = scopeOf(name).task, t = taskOf(p, tid)?.t;
  if (t?.kind === "judge") {
    const odd = given.find((g) => !t.answers.includes(g.answer));
    if (odd) return yield* refuse("not-an-answer", `${odd.answer} is not one of ${t.answers.join(", ")}`);
    return yield* records.as(who, Effect.forEach(given, (g) => say(who, tid, { type: typeAt(t.judges), id: g.id, n: g.n }, g.answer)).pipe(Effect.map((x) => x.length)));
  }
  if (t?.kind !== "label") return yield* refuse("no-task", `${p.id} has no question ${name}`);
  return yield* records.as(who, Effect.gen(function* () {
    const { s } = yield* standingFor(p, who, today, name), left = unlabelled(p, tid, t, s);
    for (const g of given) {
      const k = left.find((x) => x.id === g.id && x.n === g.n);
      if (!k) return yield* refuse("moved", `${g.id} version ${g.n} is not asked about now. Ask for the next step again`);
      const r = recOf(t.writes, k), got = readAnswers(t.ask(r, s.facts).questions, g.answer);
      if ("wrong" in got) return yield* refuse("not-an-answer", `${g.id}: ${got.wrong}`);
      yield* labelled(who, tid, t, k, t.decide(r, got.answers, s.facts), s);
    }
    return given.length;
  }));
});

/** A person's answer about one record: yes, with the fields they give, or no, with why. `rests` is what the question gave. */
export type Said = { readonly id: string; readonly n: number; readonly yes: boolean; readonly fill?: Value; readonly why?: string; readonly rests?: string };

/** Takes a person's answers at a step that asks for more than a yes. All of them count, or none does, and each refusal says what to give instead. */
export const settle = Effect.fn("process.settle")(function* (p: Program, who: Session, today: string, name: string, given: readonly Said[]): Effect.fn.Return<readonly Change[], Failure, Needs> {
  const records = yield* Records, tid = scopeOf(name).task, t = taskOf(p, tid)?.t;
  if (t?.kind !== "person") return yield* refuse("no-task", `${p.id} asks nobody at ${name}`);
  if (who.via !== null) return yield* refuse("person-only", `only a person answers this, and this connection is ${who.via}'s`);
  if (isPlain(t)) return yield* refuse("a-draft", `${name} asks for a yes to a draft, so answer the draft`);
  return yield* records.as(who, Effect.gen(function* () {
    const { s } = yield* standingFor(p, who, today, name), left = waitingOn(p, tid, t, s), out: Change[] = [];
    for (const g of given) {
      const k = left.find((x) => x.id === g.id && x.n === g.n), why = g.why?.trim() ?? "";
      if (!k) return yield* refuse("moved", `${g.id} version ${g.n} is not asked about now, because it was answered or it changed`);
      const was = recOf(t.writes, k), takes = [...(t.fill ?? []), ...(t.mayFill ?? [])], strange = Object.keys(g.fill ?? {}).filter((f) => !g.yes || !takes.includes(f));
      if (t.restsOn && g.rests !== sha256(t.restsOn(was, s.facts))) return yield* refuse("moved", `what ${g.id} rests on changed after it was asked about, so read it again`);
      if (strange.length) return yield* refuse("not-asked", `${g.id}: ${g.yes ? `this question takes only ${takes.join(", ") || "a yes or a no"}` : "a no fills nothing in"}, so ${strange.join(" and ")} could not be taken`);
      if (!g.yes) {
        if (t.whyNo && !why) return yield* refuse("why-needed", `${g.id}: a no needs its reason, so what comes next can answer it`);
        if (t.reject) out.push(yield* put(who, name, t.writes, t.act, { id: k.id, value: { ...k.value, ...t.reject(why, was, s.facts, who.person) } }, s, "as before"));
        else { yield* say(who, tid, k, why); out.push({ unchanged: { type: k.type, id: k.id, n: k.n } }); }
        continue;
      }
      if (why) return yield* refuse("condition", `${g.id}: a yes takes it as it stands, and "${why}" would be kept nowhere. Put the change into the answer, or say no and why`);
      const r: Rec = { ...was, value: { ...was.value, ...g.fill }, asked: was.value }, lacks = (t.fill ?? []).filter((f) => (r.value[f] ?? null) === null);
      if (lacks.length) return yield* refuse("not-filled", `${g.id} still has no ${lacks.join(" and no ")}`);
      const wrong = t.refuses?.(r, s.facts), right = t.right?.(r, s.facts);
      if (wrong) return yield* refuse("task-refused", `${g.id}: ${wrong}`);
      if (right) return yield* refuse("no-right", `${g.id} needs the decision right ${right}, and the tables do not keep who holds it yet`);
      const yes: Rec = { id: k.id, value: { ...r.value, ...(typeof t.confirm === "function" ? t.confirm(r, s.facts, who.person) : t.confirm) } }, reads = [...readsOf(t, s)];
      for (const x of t.puts ?? []) for (const made of x.records(yes, s.facts, who.person)) out.push(yield* put(who, name, x.act.place, x.act, made, s, reads));
      out.push(yield* put(who, name, t.writes, t.act, yes, s, reads));
    }
    return out;
  }));
});

/** What a call for one record came to: it is there, it waits for a person, or whoever is connected must write it. */
export type Called = { readonly made: Read } | { readonly waits: string } | { readonly next: Next };

/** Gets the record of a type about one thing from the one task that creates it, with nothing beside it run. */
export const call = Effect.fn("process.call")(function* (programs: readonly Program[], who: Session, today: string, want: { readonly record: Pick<RecordHandle, "id">; readonly about: string; readonly task?: string }): Effect.fn.Return<Called, Failure, Needs> {
  const records = yield* Records, about = `the ${want.record.id} about ${want.about}`;
  const all = programs.flatMap((p) => Object.entries(p.activities).flatMap(([activity, a]) => Object.entries(a.tasks).flatMap(([tid, t]) => ("act" in t && t.act?.act === "create" && t.act.record.id === want.record.id ? [{ p, activity, tid, t, act: t.act }] : []))));
  const [one, ...others] = want.task === undefined ? all : all.filter((c) => c.tid === want.task);
  if (!one) return yield* refuse("no-creator", `no task${want.task ? ` ${want.task}` : ""} creates a ${want.record.id}`);
  if (others.length) return yield* refuse("several-creators", `${[one, ...others].map((c) => c.tid).join(" and ")} each create a ${want.record.id}, so a person picks one and the call names it`);
  const { p, activity, tid, t, act } = one, scope: Scope = { run: "intake", subject: null, about: want.about }, name = nameOf(tid, scope);
  return yield* records.as(who, Effect.gen(function* () {
    const s = yield* seenIn(p, who, yield* load(p, who, today), scope);
    const found = (st: State): Called | null => {
      const k = mine(st, act.place).find((x) => aboutOf(act, recOf(act.place, x)) === want.about), d = st.open.find((x) => x.type === act.record.id && aboutOf(act, x) === want.about);
      return k ? { made: { type: k.type, id: k.id, n: k.n } } : d ? { waits: d.draft } : null;
    };
    const there = found(s);
    if (there) return there;
    const lacks = ("needs" in t ? t.needs ?? [] : []).filter((x) => !mine(s, placeOf(x)).length).map((x) => x.id);
    if (lacks.length) return yield* refuse("input-missing", `${about} cannot be made: there is no ${lacks.join(" and no ")}`);
    if (t.kind === "generate") {
      const briefs = briefsOf(p, t, s);
      if (briefs && !briefs.length) return yield* refuse("nothing-to-make", `${tid} finds nothing to write about ${want.about}`);
      return { next: asksToWrite(p, activity, tid, t, s, `${about} is asked for`, briefs) };
    }
    if (t.kind !== "compute") return yield* refuse("not-built", `${tid} makes ${about}, and a ${t.kind} step cannot be called here yet`);
    yield* compute(p, who, name, t, s);
    const after = yield* seenIn(p, who, yield* load(p, who, today), scope), got = found(after), c = t.check?.check(after.facts);
    if (!got) return yield* refuse("nothing-to-make", `${tid} worked out no ${want.record.id} about ${want.about}`);
    return "made" in got && c && !c.ok ? yield* refuse("task-check", c.why) : got;
  }));
});
