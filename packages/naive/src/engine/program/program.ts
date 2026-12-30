// A level 3 process's program, as B15 writes it (EE-340): the process holds activities, every activity holds tasks,
// and every task holds steps. This file is the metamodel side: the shapes, one constructor per allowed task kind, the
// step grammar each kind expands to, the guards and exit checks an activity is made of, the activity's derived state,
// and the holes a program still has. It is pure: nothing here reads a file or calls a model. The runner is
// ./run.ts, which turns a program into one effect/workflow Workflow.make.
//
//   export const program = process(e1_1_1, {
//     activities: {
//       "1.1.1.1": activity({
//         title: "Identify competitors",
//         entry: has("strategy/problem", "strategy/icp"),
//         exit: every("purpose/competitor", "each competitor names its domain, offering and a dated source", (c) => ...),
//         tasks: {
//           "1.1.1.1.N1": task.worker.generate({ ... }),
//           "1.1.1.1.N2": task.worker.judge({ ... }),
//         },
//       }),
//     },
//   })
//
// An activity performs nothing: it is its definition (the element it stands for), an entry guard and an exit check.
// Tasks perform, each with one performer the kind fixes: a worker (a model writes words or answers one closed
// question), code (a rule settles it) or a person (a decision, a value or a commitment). A kind that would let a
// worker decide has no constructor, so it does not compile. Steps are never written by hand: `stepsOf` derives them
// from the task's kind (B15 section 3), and every step names the node it touches and that node's state before and
// after.
//
// Not built: the fetch and send steps reach no connection yet, because the runner does not call the
// connection port (B15 section 7), and a send task leaves a line that says so; the judge's verdict is kept in the run's
// journal and not written as a record, because no verdict record type exists.

import type { CodeBody, CodeStep, Test } from "./code.ts";
import type { Effect } from "effect";
import { Refused, type NaiveError } from "../../core/effect/errors.ts";
import type { ElementId } from "../../core/element-id.ts";
import type { JudgeAnswer, JudgeQuestion } from "../../core/judge-protocol.ts";
import type { QuestionFile } from "../../core/judge-questions.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import type { LeftOut, RepositoryAt } from "./repository.ts";
import type { Search } from "./search.ts";
import { isOwnRecord, placeOf, type Act, type CreateAct, type FieldOf, type ModifyAct, type OwnRecords, type TypedHandle } from "./acts.ts";

/**
 * One record as a program reads it: its id and its value. `held` names the draft file it waits in when this run wrote it
 * and the door holds it, so it is not live. Only a task sees such a record, and only of a type it names; a guard and an
 * exit check see what is live. `asked` is what the record said when a person was asked about it, before they filled anything
 * in, so a rule can tell their words from the ones they were shown.
 */
export type Rec = { readonly id: string; readonly value: Readonly<Record<string, unknown>>; readonly held?: string; readonly asked?: Readonly<Record<string, unknown>> };

/**
 * What guards and checks read: the business's date, the records of every type the program names, the activities
 * already met in this run, and the verdicts the run's judge tasks gave, by task and then by record id.
 */
export type Facts = {
  /** The business's date, from the business clock, for a rule that dates what it writes. */
  readonly today: string;
  readonly records: ReadonlyMap<string, readonly Rec[]>;
  readonly met: ReadonlySet<string>;
  readonly verdicts: ReadonlyMap<string, ReadonlyMap<string, string>>;
  /** Which try of each activity this is, from 1, for a task that does something else once a second try has failed. */
  readonly tried?: ReadonlyMap<string, number>;
  /** What a judge said beside its answers, by task and record, for the record that is written again. */
  readonly whys?: ReadonlyMap<string, ReadonlyMap<string, string>>;
  /** What was wrong with the last answer of each generate task whose drafts were all refused in this try of its activity, by task id. Its records are missing for that reason, and not because the model had none to write. */
  readonly undrafted?: ReadonlyMap<string, string>;
  /** What a call asks for, when one task runs on its own (./call.ts); unset in a run of the whole process. */
  readonly about?: string;
  /** The record this run is for, when its program runs once for each record of a type (`ProgramDef.subject`). */
  readonly subject?: Rec;
  /** The texts of the raw sources a task asked for (`GenerateTask.texts`), by source id. */
  readonly texts?: ReadonlyMap<string, string>;
  /** Every search this run made, in order: for which task, what was looked for, where, when and how many pages came back. */
  readonly searched?: readonly Searched[];
  /** By place, the records that the task named in `after` read in this run, as they stood then. Empty until that task got through its work. Only for a task that names one (./change-after.ts). */
  readonly workedFrom?: ReadonlyMap<string, readonly Rec[]>;
  /** The ids of the records that task got no answer about, or that are another run's. Only for a task that names one in `after`. */
  readonly undone?: ReadonlySet<string>;
  /** The other records of the subject's type, for a task that compares. `records` holds only the subject itself. */
  readonly others?: readonly Rec[];
  /** Which of the process's own records rest on an older version of something that was read for them (./behind.ts). Only for a program that asks for it (`ProgramDef.behind`). */
  readonly behind?: readonly Behind[];
};

/**
 * A record of the process that rests on an older version of one input: the record, the activity that read the input for it,
 * the input, the version that was read, and the version that stands now, or null when that record is gone. A version is the
 * hash a run names in `basedOn`.
 */
export type Behind = {
  readonly place: string; readonly id: string; readonly element: string; readonly record: string; readonly input: string; readonly read: string; readonly now: string | null;
  /** The activity of the same process whose task wrote the version that stands now. Left out when anybody else did. */
  readonly by?: string;
  /** Set when the activity's own work has read the version that stands, and only what a person said still rests on the older one. So the person is to be asked again, and the work is not to be done again. */
  readonly redone?: true;
};

/** One search a run made, as a record that names its searches holds it. */
export type Searched = { readonly task: string; readonly query: string; readonly where: string; readonly on: string; readonly results: number };

/** An entry guard: pure, over facts, with the sentence it stands for, the record types it reads and the activities it needs met. `lacks` says only the part that does not hold yet, for a guard with more than one part. `rests` says when a closed guard waits for something to happen, and no record lacks a part: then nobody is asked to change a record that is right as it stands. `awake` is a joined guard without its parts that rest, so what the others lack is still asked for, and null while no part rests. */
export type Guard = { readonly says: string; readonly lacks?: (_f: Facts) => string; readonly reads: readonly string[]; readonly needs?: readonly string[]; readonly holds: (_f: Facts) => boolean; readonly rests?: (_f: Facts) => boolean; readonly awake?: (_f: Facts) => Guard | null; readonly ownOf?: OwnReads };
/**
 * What an exit check answers. `lowers`, on a passing verdict, says the activity is met on a weaker footing (none found,
 * an optional input missing), which grades the run lower (B16 section 5).
 */
export type Verdict = { readonly ok: boolean; readonly why: string; readonly lowers?: string };
/** An exit check: pure, over facts, with the sentence it stands for and the record types it reads. */
export type Check = { readonly says: string; readonly reads: readonly string[]; readonly check: (_f: Facts) => Verdict; readonly ownOf?: OwnReads };
/** Of which places a guard or a check looks only at the records one process wrote, and which process (`ofOwn`). */
export type OwnReads = { readonly process: string; readonly places: ReadonlyMap<string, OwnRecords> };

const recordsOf = (f: Facts, type: string): readonly Rec[] => f.records.get(type) ?? [];

/** The guard that holds once a record of every named type exists. */
export const has = (...types: readonly string[]): Guard => ({
  says: `${types.join(" and ")} exist${types.length === 1 ? "s" : ""}`,
  reads: types,
  lacks: (f) => { const left = types.filter((t) => !recordsOf(f, t).length); return `${left.join(" and ")} exist${left.length === 1 ? "s" : ""}`; },
  holds: (f) => types.every((t) => recordsOf(f, t).length > 0),
});

/** A guard in a function's own words, said whole, because its parts have no words of their own. Pure. */
export const saying = (says: string, { lacks: _parts, ...g }: Guard): Guard => ({ ...g, says });

/** What of a guard does not hold yet, as a sentence. Pure. */
export const lackOf = (g: Guard, f: Facts): string => g.lacks?.(f) ?? g.says;

/** The guard that holds once every named activity of this run is met. */
export const met = (...activities: readonly string[]): Guard => ({
  says: `${activities.join(" and ")} met`,
  reads: [],
  needs: activities,
  lacks: (f) => `${activities.filter((a) => !f.met.has(a)).join(" and ")} met`,
  holds: (f) => activities.every((a) => f.met.has(a)),
});

/** The guard that holds when every one of the given guards holds. */
export const both = (...guards: readonly Guard[]): Guard => ({
  says: guards.map((g) => g.says).join(", and "),
  reads: [...new Set(guards.flatMap((g) => g.reads))],
  needs: [...new Set(guards.flatMap((g) => g.needs ?? []))],
  lacks: (f) => guards.filter((g) => !g.holds(f)).map((g) => lackOf(g, f)).join(", and "),
  rests: (f) => { const left = guards.filter((g) => !g.holds(f)); return left.length > 0 && left.every((g) => g.rests?.(f) === true); },
  awake: (f) => {
    const now = guards.flatMap((g) => (!g.holds(f) && g.rests?.(f) === true ? [] : [g.awake?.(f) ?? g]));
    return now.length === guards.length && now.every((g, i) => g === guards[i]) ? null : both(...now);
  },
  holds: (f) => guards.every((g) => g.holds(f)),
});

/**
 * The check that passes when at least `least` records of the type exist and `problem` finds nothing wrong with any of
 * them. `problem` answers what is wrong with one record, or null.
 */
export const every = (type: string, says: string, problem: (_r: Rec) => string | null, least = 1): Check => ({
  says,
  reads: [type],
  check: (f) => {
    const rs = recordsOf(f, type);
    if (rs.length < least) return { ok: false, why: `${type} holds ${rs.length} record${rs.length === 1 ? "" : "s"}, and at least ${least} ${least === 1 ? "is" : "are"} needed` };
    const wrong = rs.flatMap((r) => { const p = problem(r); return p === null ? [] : [`${r.id}: ${p}`]; });
    return wrong.length ? { ok: false, why: wrong.join("; ") } : { ok: true, why: `${rs.length} ${type} record${rs.length === 1 ? "" : "s"}, each ${says}` };
  },
});

/**
 * The check that passes when the judge task gave a passing answer for every record it judged, and judged one at least.
 * With several passing answers (`yes`, `no`) it only asks that every record got an answer, for a check that reads the
 * answers themselves.
 */
export const judged = (task: string, ...pass: readonly [string, ...string[]]): Check => ({
  says: `${task} answered ${pass.join(" or ")} for every record it judged`,
  reads: [],
  check: (f) => {
    const v = f.verdicts.get(task);
    if (!v || v.size === 0) return { ok: false, why: `${task} has judged nothing in this run` };
    const whys = f.whys?.get(task), off = [...v].filter(([, a]) => !pass.includes(a)).map(([id, a]) => `${id} is ${a}${whys?.has(id) ? ` (${whys.get(id)})` : ""}`);
    return off.length ? { ok: false, why: `${task}: ${off.join(", ")}` } : { ok: true, why: `${task} answered ${pass.join(" or ")} for all ${v.size}` };
  },
});

/**
 * The check that passes when one of the given checks passes, tried in order: the first that passes answers, with its
 * reason and anything it lowers. When none passes, the reason names every failure.
 */
export const anyOf = (...checks: readonly Check[]): Check => ({
  says: checks.map((c) => c.says).join(", or "),
  reads: [...new Set(checks.flatMap((c) => c.reads))],
  check: (f) => {
    const vs: Verdict[] = [];
    for (const c of checks) {
      const v = c.check(f);
      if (v.ok) return v;
      vs.push(v);
    }
    return { ok: false, why: vs.map((v) => v.why).join("; or ") };
  },
});

/**
 * A guard or a check that looks only at what its own process wrote of the types named (`own` and `ownRaised` in
 * ./acts.ts), so another process that writes one of them gives it nothing new to do. Wrap the whole guard or check: one
 * joined with others by `both`, `allOf` or `anyOf` afterwards still sees only its own, but counts as reading them all. Pure.
 */
export const ofOwn = <T extends Guard | Check>(process: string, g: T, first: OwnRecords, ...more: readonly OwnRecords[]): T => {
  const own: T = { ...g, ownOf: { process, places: new Map([first, ...more].map((o) => [placeOf(o.own), o])) } };
  if ("check" in g) return { ...own, check: (f: Facts) => g.check(shownTo(own, f)) };
  const { lacks, rests, awake } = g;
  return { ...own, ...(lacks ? { lacks: (f: Facts) => lacks(shownTo(own, f)) } : {}), ...(rests ? { rests: (f: Facts) => rests(shownTo(own, f)) } : {}), ...(awake ? { awake: (f: Facts) => { const now = awake(shownTo(own, f)); return now && ofOwn(process, now, first, ...more); } } : {}), holds: (f: Facts) => g.holds(shownTo(own, f)) };
};
/** The facts a guard or a check is shown: of a type it looks at only its own process's records of, those. Pure. */
const shownTo = ({ ownOf }: Guard | Check, f: Facts): Facts => ownOf ? { ...f, records: narrowed(ownOf.places, f.records, ownOf.process) } : f;

/** The check that passes when every one of the given checks passes. Its reason is the first failure, else every pass. */
export const allOf = (...checks: readonly Check[]): Check => ({
  says: checks.map((c) => c.says).join(", and "),
  reads: [...new Set(checks.flatMap((c) => c.reads))],
  check: (f) => {
    const vs = checks.map((c) => c.check(f));
    const bad = vs.find((v) => !v.ok);
    const lowers = vs.flatMap((v) => v.lowers ? [v.lowers] : []);
    return bad ?? { ok: true, why: vs.map((v) => v.why).join("; "), ...(lowers.length ? { lowers: lowers.join("; ") } : {}) };
  },
});

/** A prompt, kept in the program module beside the task that sends it (B15 rule 8). Its id names it in the trace. */
export type Prompt = { readonly id: string; readonly text: string };

/**
 * What a task written with an act carries (./acts.ts): the act itself, the record types it cannot do without, and its
 * own check on what it leaves, which a call for its record must pass before the caller gets it. A task still written with
 * bare places has none of them, and no call reaches it.
 */
export type Acting = {
  readonly act?: Act;
  readonly needs?: readonly RecordHandle[];
  readonly check?: Check;
};

/** Who performs a task. Fixed by its kind. */
export type Performer = "code" | "worker" | "person";

/**
 * What a generate task is to write: the one record it is about, or as many as the inputs call for when unset, the inputs the model is shown, and the fields code settles
 * itself, which replace whatever the model wrote there.
 */
export type Brief = { readonly about?: string; readonly inputs: Readonly<Record<string, unknown>>; readonly fixed?: Readonly<Record<string, unknown>> };
/** A task a model writes: read inputs, fetch outside sources, generate, validate against the schema, write as drafted. */
export type GenerateTask = Acting & {
  readonly kind: "generate";
  readonly title: string;
  readonly reads: readonly string[];
  readonly writes: string;
  /** The places it reads only its own process's records of (`own` and `ownRaised` in ./acts.ts). */
  readonly ownOf?: ReadonlyMap<string, OwnRecords>;
  /** The schema the drafts are validated against, by its file name under records/. */
  readonly schema: string;
  readonly prompt: Prompt;
  /**
   * Which records to write, worked out by code, and all the model is shown for each one. The model is asked once per
   * entry and may write only the record `about` names (the field the task's act names), so it never picks its own work
   * and never sees another customer's records. Unset, the model is asked once and shown everything the task reads.
   */
  readonly each?: (_f: Facts) => readonly Brief[];
  /**
   * The fields the model may write. Every other field of its answer is dropped, so a field code or the judge settles is
   * never taken from the model. A task written with an act names them.
   */
  readonly fills?: readonly string[];
  /** What is wrong with one draft that the schema cannot say, or null. It sees every draft of the same answer too. A refused draft goes back to the model with the reason and is never written. */
  readonly refuse?: (_draft: Rec, _f: Facts, _answer: readonly Rec[]) => string | null;
  /** What code adds to a draft that passed every check, before it is written: what a person or an earlier task settled and the model was not shown. Pure. */
  readonly finish?: (_draft: Rec, _f: Facts, _answer: readonly Rec[]) => Rec;
  /** The raw sources whose texts the task's own functions read, as `texts` of the facts. A source's record says where a text came from and not what it says. */
  readonly texts?: (_f: Facts) => readonly string[];
  /**
   * What to look for on the web, worked out by code from the records, or null when there is nothing to look for. Naive runs
   * the search itself before the model is asked (./search.ts, EE-547), and the draft may cite only the pages it found. A
   * task with one does not begin while the search cannot run. No field about a person is ever part of it.
   */
  readonly search?: (_f: Facts) => Search | null;
  /**
   * The fields of an existing record this task writes, as dotted paths (`cells.rivalry`). Code copies only these from
   * the model's draft into the record as it stands, so a task never overwrites what another task wrote. Unset, the
   * draft is the whole record.
   */
  readonly owns?: readonly string[];
  /** Saved answers a test or an eval replays in place of the model (run lifecycle, seam 6). Not read by the runner yet. */
  readonly fixtures?: readonly string[];
};
/** A task a model answers: one closed question per record, the answer one of `answers`. */
export type JudgeTask = {
  readonly kind: "judge";
  readonly title: string;
  readonly judges: string;
  readonly question: Prompt;
  readonly answers: readonly [string, ...string[]];
  /**
   * Set where the question is about the pages a record cites: the model is shown the words of each page this run opened, and
   * a record with a page nobody could open is given `unread` as its answer without asking. Unset, it is shown the record alone.
   */
  readonly pages?: { readonly unread: string };
  /** Saved answers a test or an eval replays in place of the model (run lifecycle, seam 6). Not read by the runner yet. */
  readonly fixtures?: readonly string[];
};
/** What a label task's answers settle for one record: the record with its labels, whether a person must look, and why. */
export type Labelled = { readonly value: Readonly<Record<string, unknown>>; readonly verdict: "settled" | "person"; readonly why: string };
/**
 * A task that labels records through the judge seam (EE-252): one typed request per record `only` picks, answered with
 * a confidence for each question. The task supplies two pure functions, `ask` (the request) and `decide` (what the
 * answers settle), so code decides and the judge only answers. The fields in `owns` are written through the door, and
 * the verdict says whether a person must look. With no judge or no consent `decide` gets no answers.
 */
export type LabelTask = Acting & {
  readonly kind: "label";
  readonly title: string;
  readonly reads: readonly string[];
  readonly writes: string;
  /** The judge site: its question file (EE-253), which names its detector and is hashed into the program version. */
  readonly site: QuestionFile;
  readonly only: (_r: Rec, _f: Facts) => boolean;
  /** What code can settle for a record with no question asked, or null when the judge must be asked. */
  readonly settle?: (_r: Rec, _f: Facts) => Labelled | null;
  readonly ask: (_r: Rec, _f: Facts) => { readonly state: Readonly<Record<string, unknown>>; readonly questions: Readonly<Record<string, JudgeQuestion>> };
  readonly decide: (_r: Rec, _answers: Readonly<Record<string, JudgeAnswer>>, _f: Facts) => Labelled;
  readonly owns: readonly [string, ...string[]];
};
/** A task code settles by a rule over the facts, writing what the rule worked out. The rule may be an Effect: one that fails writes nothing, and its reason is the try's (EE-542). A plain function is taken too. */
export type ComputeTask = Acting & {
  readonly kind: "compute";
  readonly title: string;
  readonly reads: readonly string[];
  readonly writes: string;
  /** The places it reads only its own process's records of (`own` and `ownRaised` in ./acts.ts). */
  readonly ownOf?: ReadonlyMap<string, OwnRecords>;
  readonly compute: (_f: Facts) => readonly Rec[] | Effect.Effect<readonly Rec[], NaiveError>;
  /** The task of its process whose work it answers for: it writes only once that task got through (./change-after.ts). */
  readonly after?: string;
};
/** The records a task is handed: of a place it reads only its own of, those its process wrote. Pure. */
export const handedTo = (task: string, t: ComputeTask | GenerateTask, records: ReadonlyMap<string, readonly Rec[]>): ReadonlyMap<string, readonly Rec[]> => !t.ownOf ? records : narrowed(t.ownOf, records, task);
/** The records with each place of `own` cut down to what the process of `task` wrote. Pure. */
const narrowed = (own: ReadonlyMap<string, OwnRecords>, records: ReadonlyMap<string, readonly Rec[]>, task: string): ReadonlyMap<string, readonly Rec[]> =>
  new Map([...records].map(([place, rs]) => { const o = own.get(place); return [place, o ? rs.filter((r) => isOwnRecord(o, r, task)) : rs]; }));
/** A task a hand-written rule settles (./code.ts): it reads records and writes nothing. */
export type RuleTask = { readonly kind: "rule"; readonly title: string; readonly code: CodeStep & { readonly kind: "body"; readonly run: CodeBody } };
/** Fields of a record, by name. */
type Fields = Readonly<Record<string, unknown>>;
/**
 * A task a person settles: read the drafts, ask the person, write as confirmed. The person answers confirm or reject for
 * the drafts of `writes` that `only` picks from the facts (all of them when unset), and a confirm writes the fields of `confirm` into
 * each, through the door as that person. With nothing to confirm the task asks no one.
 */
/**
 * An answer that may be changed. The question is put again about the live record, which stands until a new yes changes it
 * (AnswerAgain.tla). A no leaves the record as it is.
 */
export type Again = {
  /** Why this answer can no longer be changed, or null when it can. */
  readonly closed: (_r: Rec, _f: Facts) => string | null;
  /** What to ask when it is asked again. */
  readonly text: string;
  /** Fields the person may also give then, which nobody could answer the first time. */
  readonly mayFill?: readonly string[];
  /** What the person reads about it: what they said last. */
  readonly shows: (_r: Rec, _f: Facts) => string;
};
export type PersonTask = Acting & {
  readonly kind: "person"; readonly title: string; readonly reads: readonly string[]; readonly writes: string; readonly asks: Prompt;
  /** The fields a yes sets on the record: fixed ones, or worked out from the record as the person filled it in, the day it is and who said yes, so an `approved_by` is the person who answered. With a rule, `only` alone says which records still wait. */
  readonly confirm: Fields | ((_r: Rec, _f: Facts, _by: string) => Fields);
  /**
   * Records of other types that the same yes makes or changes, written as the person before the one they were asked about,
   * so a refusal of it sends the yes back whole. The question must say that it does. Null when this yes makes none.
   */
  readonly puts?: readonly { readonly act: Act; readonly records: (_r: Rec, _f: Facts, _by: string) => readonly Rec[] }[];
  /** The fields the person may give with a yes. A record that still lacks one of them is not confirmed. */
  readonly fill?: readonly string[];
  /** The fields the person may give with a yes and may leave out. */
  readonly mayFill?: readonly string[];
  /** The fields a no sets on the record, given the person's words and who said them. Without it a no writes nothing. */
  readonly reject?: (_why: string, _r: Rec, _f: Facts, _by: string) => Fields;
  /**
   * What a no does to a draft of this run that waits to change a live record. Left out, the no is written on the live
   * record and the draft ends. With `keep`, the draft stays with the reject's fields in it, for the task that rewrites it,
   * and the live record is not touched. `only` must then leave it out until it is rewritten.
   */
  readonly turnedDown?: "keep";
  /** Whether a no must say why, because what comes next is written from the reason. A bare no is asked about again. */
  readonly whyNo?: true;
  readonly only?: (_r: Rec, _f: Facts) => boolean;
  /** Set when every part of what the person may change has to stay, so that nobody is told they may take one out. */
  readonly partsStay?: true;
  /** What an answer rests on besides the record itself, such as who agreed to take a job. When it changed since the question was asked, the answer is not taken and the question is asked again. Figures that only inform are left out, or a right answer would be refused each time one moved. */
  readonly restsOn?: (_r: Rec, _f: Facts) => string;
  /**
   * How a person changes this answer after it was taken (./answers.ts). Left out, they cannot change it here, because
   * something may already have acted on it: an invoice went out, a customer was written to.
   */
  readonly again?: Again;
  /** What the person reads about each record before answering, in their words. Without it the question names the record and no more. */
  readonly shows?: (_r: Rec, _f: Facts) => string;
  /** Why a yes cannot stand, from the record as the person filled it in, or null. The question is put again with the reason, and what they gave is kept. */
  readonly refuses?: (_r: Rec, _f: Facts) => string | null;
  /** The decision right a yes to this record needs, by its class in governance/decision-rights.json, or null when any of the business's people may give it. */
  readonly right?: (_r: Rec, _f: Facts) => string | null;
  /** How long the person has before the reminder and then the delegate (run lifecycle, seam 5), as an ISO 8601 duration. Not enforced yet. */
  readonly deadline?: string;
};
/**
 * A task code settles by reading what records cite (B16 5.2 E8): read the records of `of`, fetch every page they cite,
 * hash it, and write back each record whose citations changed. A first read keeps the page's sha256 and `fetched`; a
 * read that differs or fails writes `changed`. See engine/program/sources.ts.
 */
export type SourcesTask = {
  readonly kind: "sources"; readonly title: string; readonly of: readonly string[]; readonly acts?: readonly ModifyAct[];
  /** Which records to read the pages of, all of them when unset. A record a person approved is left out here, or a page that is new every day would write to it at each run. */
  readonly only?: (_r: Rec, _f: Facts) => boolean;
};
/**
 * A task code settles by reading a code repository at one commit (./repository.ts). Each text it reads is kept as a raw
 * source, one for each different text, and `record` works out what the reading comes to from them. A repository that
 * still stands at the commit it was last read at writes nothing. One that cannot be read fails the task, with why.
 */
export type RepositoryTask = {
  readonly kind: "repository"; readonly title: string; readonly reads: readonly string[]; readonly writes: string; readonly act: CreateAct; readonly needs?: readonly RecordHandle[];
  /** The raw sources it makes. */
  readonly keeps: CreateAct;
  /** Which repository to read, and the commit it was last read at, or null when none is linked. */
  readonly from: (_f: Facts) => { readonly at: RepositoryAt; readonly last: string | null } | null;
  /** The record a reading leaves, or null when nothing that was read says anything new. */
  readonly record: (_read: Reading, _f: Facts) => Rec | null;
};
/** What a reading brought: the commit, the folders, and each text with the raw source that keeps it. */
export type Reading = { readonly commit: string; readonly folders: readonly string[]; readonly skipped: readonly LeftOut[]; readonly texts: readonly { readonly path: string; readonly text: string; readonly source: string }[] };
/** A task that sends outside: compile, hold until approved, send. */
export type SendTask = { readonly kind: "send"; readonly title: string; readonly reads: readonly string[]; readonly sends: string;
  /** Which records of `sends` are this task's to send. Unset, all of them. Not read by the runner yet, because nothing sends. */
  readonly only?: (_r: Rec, _f: Facts) => boolean;
};
/** A task nobody has written yet, with why. A check counts it until it is zero. */
export type HoleTask = { readonly kind: "hole"; readonly title: string; readonly reason: string };

export type Task = GenerateTask | JudgeTask | LabelTask | ComputeTask | RuleTask | SourcesTask | RepositoryTask | PersonTask | SendTask | HoleTask;

/** The performer each task kind has. A hole has none yet. */
export const performerOf = (t: Task): Performer | null =>
  t.kind === "generate" || t.kind === "judge" || t.kind === "label" ? "worker" : t.kind === "person" ? "person" : t.kind === "hole" ? null : "code";

/**
 * How a task is written with an act: the act names the record type and, for a modify, the fields; `reads` names what the
 * task cannot do without and `mayRead` what it reads when it is there. The place, the schema and the owned fields follow
 * from the act, so none of them is written twice.
 */
type WithAct<T extends { readonly reads: readonly string[] }> = Omit<T, "kind" | "reads" | "writes" | "schema" | "owns" | "needs" | "act"> & {
  readonly act: Act; readonly reads: readonly RecordHandle[]; readonly mayRead?: readonly RecordHandle[];
};
/** A task code or a model writes with may also read back only what its own process wrote of a type. */
type ReadingOwn<T extends ComputeTask | GenerateTask> = Omit<WithAct<T>, "reads" | "mayRead" | "ownOf"> & { readonly reads: readonly (RecordHandle | OwnRecords)[]; readonly mayRead?: readonly (RecordHandle | OwnRecords)[] };
/** The fields a task's act settles, in the shape the runner reads. Pure. */
const acting = <T extends WithAct<GenerateTask | ComputeTask | PersonTask | LabelTask>>(t: T) => {
  const { mayRead = [], ...rest } = t;
  return { ...rest, needs: t.reads, reads: [...t.reads, ...mayRead].map(placeOf), writes: t.act.place, schema: t.act.record.schema, ...(t.act.act === "modify" ? { owns: t.act.owns } : {}) };
};
/** The same for a task that may read back only its own process's records of a type. A type it also reads in full is not narrowed. Pure. */
const readingOwn = <T extends ReadingOwn<ComputeTask> | ReadingOwn<GenerateTask>>(t: T) => {
  const { mayRead = [], ...rest } = t, all = [...t.reads, ...mayRead], isOwn = (r: RecordHandle | OwnRecords): r is OwnRecords => "own" in r, typeRead = (r: RecordHandle | OwnRecords): RecordHandle => (isOwn(r) ? r.own : r);
  const full = new Set(all.filter((r) => !isOwn(r)).map((r) => typeRead(r).id)), back = all.filter(isOwn).filter((r) => !full.has(r.own.id));
  return { ...acting({ ...rest, reads: t.reads.map(typeRead), mayRead: mayRead.map(typeRead) }), ...(back.length ? { ownOf: new Map(back.map((r) => [placeOf(r.own), r])) } : {}) };
};
/** Whether a task is written with an act. Pure. */
const hasAct = (t: object): t is { readonly act: Act } => "act" in t && t.act !== undefined;

/**
 * One constructor per allowed pair of operation and performer (B15 section 4). There is no worker decide and no code
 * ask, so neither can be written.
 */
export const task = {
  worker: {
    generate: (t: Omit<GenerateTask, "kind" | "act" | "ownOf"> | (ReadingOwn<GenerateTask> & { readonly fills: readonly string[] })): GenerateTask => ({ kind: "generate", ...(hasAct(t) ? readingOwn(t) : t) }),
    judge: (t: Omit<JudgeTask, "kind">): JudgeTask => ({ kind: "judge", ...t }),
    label: (t: Omit<LabelTask, "kind" | "act"> | (WithAct<LabelTask> & { readonly act: ModifyAct })): LabelTask => {
      if (!hasAct(t)) return { kind: "label", ...t };
      const { schema: _schema, ...rest } = acting(t);
      return { kind: "label", ...rest, owns: t.act.owns };
    },
  },
  code: {
    compute: (t: Omit<ComputeTask, "kind" | "act" | "ownOf"> | ReadingOwn<ComputeTask>): ComputeTask => ({ kind: "compute", ...(hasAct(t) ? readingOwn(t) : t) }),
    /** With acts, one modify for each record type it checks, whose fields are the ones that hold the citations. */
    sources: (t: Omit<SourcesTask, "kind" | "acts"> | (Pick<SourcesTask, "title" | "only"> & { readonly acts: readonly [ModifyAct, ...ModifyAct[]] })): SourcesTask =>
      ({ kind: "sources", ...t, of: "acts" in t ? t.acts.map((a) => a.place) : t.of }),
    repository: ({ act, reads, mayRead = [], ...t }: Omit<RepositoryTask, "kind" | "reads" | "writes" | "needs"> & { readonly reads: readonly RecordHandle[]; readonly mayRead?: readonly RecordHandle[] }): RepositoryTask =>
      ({ kind: "repository", ...t, act, writes: act.place, needs: reads, reads: [...reads, ...mayRead].map(placeOf) }),
    rule: (title: string, code: CodeStep): RuleTask => {
      if (code.kind !== "body") throw new Refused({ rule: "program-definition", message: `${code.from}#${code.step} is a test, so it guards an activity and settles no task` });
      return { kind: "rule", title, code };
    },
  },
  person: (t: Omit<PersonTask, "kind" | "act"> | WithAct<PersonTask>): PersonTask => ({ kind: "person", ...(hasAct(t) ? acting(t) : t) }),
  send: (t: Omit<SendTask, "kind">): SendTask => ({ kind: "send", ...t }),
  hole: (title: string, reason: string): HoleTask => ({ kind: "hole", title, reason }),
};

/** The operations a step may perform. */
export type Op = "read" | "fetch" | "generate" | "validate" | "judge" | "compute" | "ask" | "write" | "compile" | "hold" | "send";

/** One step: what it does, who does it, the node it touches and that node's state before and after. */
export type Step = {
  readonly id: string;
  readonly op: Op;
  readonly by: Performer;
  readonly node: string | null;
  readonly before: string | null;
  readonly after: string | null;
};

const step = (n: number, op: Op, by: Performer, node: string | null = null, before: string | null = null, after: string | null = null): Step =>
  ({ id: `s${n}`, op, by, node, before, after });

/** The step grammar (B15 section 3): the steps a task's kind expands to, in order. A hole has none. Pure. */
export const stepsOf = (t: Task): readonly Step[] => {
  switch (t.kind) {
    case "generate": {
      const looks = t.search ? 1 : 0;
      return [
        step(1, "read", "code", t.reads.join(", ") || null, "unchanged", "unchanged"),
        ...(looks ? [step(2, "fetch", "code", "the web", null, "found")] : []),
        step(2 + looks, "generate", "worker"),
        step(3 + looks, "validate", "code"),
        step(4 + looks, "write", "code", t.writes, "absent", "drafted"),
      ];
    }
    case "judge":
      return [step(1, "read", "code", t.judges, "drafted", "drafted"), step(2, "judge", "worker"), step(3, "write", "code", `verdict of ${t.judges}`, "absent", "held in the run")];
    case "label":
      return [step(1, "read", "code", t.reads.join(", "), "unchanged", "unchanged"), step(2, "judge", "worker"), step(3, "compute", "code"), step(4, "write", "code", t.writes, "unlabelled", "labelled")];
    case "compute":
      return [step(1, "read", "code", t.reads.join(", ") || null, "unchanged", "unchanged"), step(2, "compute", "code"), step(3, "write", "code", t.writes, "absent", "computed")];
    case "rule":
      return [step(1, "read", "code", null, "unchanged", "unchanged"), step(2, "compute", "code"), step(3, "write", "code", "the rule's verdict", "absent", "held in the run")];
    case "sources":
      return [step(1, "read", "code", t.of.join(", "), "drafted", "drafted"), step(2, "fetch", "code", "the cited pages", null, "original"), step(3, "compute", "code"), step(4, "write", "code", t.of.join(", "), "drafted", "drafted")];
    case "repository":
      return [step(1, "read", "code", t.reads.join(", "), "unchanged", "unchanged"), step(2, "fetch", "code", "the repository", null, "original"), step(3, "write", "code", t.keeps.place, "absent", "original"), step(4, "write", "code", t.writes, "absent", "drafted")];
    case "person":
      return [step(1, "read", "code", t.reads.join(", ") || null, "drafted", "drafted"), step(2, "ask", "person"), step(3, "write", "code", t.writes, "drafted", "confirmed")];
    case "send":
      return [step(1, "compile", "code", t.reads.join(", ") || null), step(2, "hold", "person", t.sends, null, "approved"), step(3, "send", "code", t.sends, "approved", "sent")];
    case "hole":
      return [];
  }
};

/** An activity: the element it stands for, an entry guard, an exit check, the tests that say whether it is needed, and its tasks. */
export type Activity = {
  readonly title: string;
  readonly entry: Guard;
  readonly exit: Check;
  /** Hand-written tests (./code.ts): the activity is needed only while every one holds. */
  readonly when?: readonly (CodeStep & { readonly kind: "test"; readonly run: Test })[];
  readonly tasks: Readonly<Record<string, Task>>;
};

/** An activity, as written in a program module. */
export const activity = (a: Activity): Activity => a;

/** The guard of an activity nobody has written yet: it never holds, so the run says what is missing. */
export const unwritten: Guard = { says: "the activity is written", reads: [], holds: () => false };
/** The exit check of an activity nobody has written yet: it never passes. */
export const unchecked: Check = { says: "its exit check is written", reads: [], check: () => ({ ok: false, why: "no exit check is written yet" }) };

/** A test as an activity's `when`: the entry must be a test, not a body. */
export const asWhen = (code: CodeStep): CodeStep & { readonly kind: "test"; readonly run: Test } => {
  if (code.kind !== "test") throw new Refused({ rule: "program-definition", message: `${code.from}#${code.step} is a body, so it settles a task and guards no activity` });
  return code;
};

/**
 * The program's definition: the level 3 element it belongs to, its activities by id in the order they are written,
 * how many times an unmet activity goes back to its tasks before a person is asked, and the code steps attached to the
 * process that no activity holds yet.
 */
export type ProgramDef = {
  /** What the process is called where a person reads it. The generator writes APQC's name here; an element holds only APQC's id (EE-483). */
  readonly title?: string;
  readonly activities: Readonly<Record<string, Activity>>;
  /**
   * The record type the process runs once for: each live record of it has a run of its own, so one that waits on a
   * person holds up no other. Unset, one run serves the whole business. The activities that create the type are the
   * intake, which runs with no subject (./intake.ts).
   */
  readonly subject?: RecordHandle;
  /** A subject that has ended still gets runs, because what it left in the world can still need one: units of a product that is no longer sold. */
  readonly evenEnded?: true;
  readonly maxTries?: number;
  /** The facts say which of the process's own records rest on an older input (`Facts.behind`). Unset, nothing is looked up, because it reads what every earlier run wrote. */
  readonly behind?: true;
  readonly unplaced?: readonly CodeStep[];
  /**
   * What a person has to see before anything else this process says, worked out from the live records each time it is
   * shown (./first.ts): which system is down now, and what to do. A question is kept as it was asked, and a run that
   * stops says only why, so neither can be trusted to say what happened since. No line when there is nothing to say.
   * It is given the moment and the business's time zone too, which a run does not have: a run knows only the day.
   */
  readonly first?: { readonly reads: readonly RecordHandle[]; readonly says: (_f: Facts, _clock: Clock) => readonly string[] };
  /**
   * What starts the program (run lifecycle, seam 3). A program may have several; due works out each one and reports
   * the most pressing (B15 section 9). `check-programs` refuses a cycle among record-state triggers (B15 8.3).
   */
  readonly triggers?: readonly ProgramTrigger[];
  /**
   * What must exist before the program may run (EE-217's prerequisites, moved from the workflow file into the
   * program, B15 section 9): `meetings`, the processes whose program a meeting must have walked with its goal
   * reached, and `records`, record refs that must be live.
   */
  readonly requires?: ProgramRequires;
  /**
   * The record types the process writes that no task of it writes yet, carried from the workflow it replaced until
   * its tasks are written (row B6), so the prerequisites lock still knows who writes a route. Each is the imported
   * record type module's handle, never a route written out (EE-483); the facts work out the route.
   */
  readonly writes?: readonly RecordHandle[];
  /** The record types the process reads, each required or optional (run lifecycle, seam 4). */
  readonly inputs?: readonly ProgramInput[];
  /** The most model calls one run may make (run lifecycle, seam 7). Unset is no limit yet. */
  readonly budget?: { readonly modelCalls: number };
};

/**
 * A typed trigger (B15 section 8.3): a request through the door, a clock slot, or a record reaching a named state. A
 * record state names its record type by the imported module's handle, never by a route written out (EE-483).
 */
export type ProgramTrigger =
  | { readonly kind: "request" }
  | { readonly kind: "schedule"; readonly every: Every; readonly during?: "campaign" | "sprint" }
  | { readonly kind: "record-state"; readonly type: RecordHandle; readonly during?: "campaign" | "sprint"; readonly where?: Holding; readonly ids?: IdStarts } & Reaches;
/**
 * What a record state trigger listens for: the record reaches a named state, or one of the named fields of a record that
 * exists gets another value while its status stays, such as a safety note on a bug that is open already.
 */
export type Reaches = { readonly state: string; readonly fields?: undefined } | { readonly state?: undefined; readonly fields: readonly [string, ...string[]] };
/** Which records of a type a trigger listens for, by the values a field may hold. One type can serve many processes: a request for a bill is Finance's, and one for a legal duty is not. */
export type Holding = Readonly<Record<string, readonly [string, ...string[]]>>;
/** How the ids of the records a trigger listens for begin, as an act says it of the ones it writes (./acts.ts). A process that waits for the answers to its own decisions names them, so another process's decision does not start it. */
export type IdStarts = readonly [string, ...string[]];
/** The trigger that starts a program when a record that holds one of these values reaches a state. A name the type does not have is a compile error. */
export const reaches = <T>(type: TypedHandle<T>, state: string, where: { readonly [K in FieldOf<T>]?: readonly [string, ...string[]] }, ids?: IdStarts): ProgramTrigger => ({ kind: "record-state", type, state, where: where as Holding, ...(ids ? { ids } : {}) });
/** The trigger that starts a program when one of these fields of a record that exists gets another value: of any record of the type, or only of those `which` names, by how their ids begin or by the values they hold once they have changed. A name the type does not have is a compile error. */
export const changed = <T>(type: TypedHandle<T>, fields: readonly [FieldOf<T>, ...FieldOf<T>[]], which?: { readonly ids?: IdStarts; readonly where?: { readonly [K in FieldOf<T>]?: readonly [string, ...string[]] } }): ProgramTrigger => ({ kind: "record-state", type, fields, ...(which?.ids ? { ids: which.ids } : {}), ...(which?.where ? { where: which.where as Holding } : {}) });
/** The moment somebody looks, in milliseconds, and the time zone the business keeps. */
export type Clock = { readonly at: number; readonly zone: string };
/**
 * A schedule's slot. `once` is due until one run finishes (what the old intake workflows were); the others are a
 * cadence from the last finished run. `during`, on a schedule or a record state, holds the trigger to an open campaign
 * or sprint that covers the program, and a record state then counts only from the time box's start.
 */
export type Every = "once" | "daily" | "weekly" | "monthly" | "quarterly";
/** The program's prerequisites (EE-217): program keys a meeting walked, and record refs that are live. */
/** `meetings` names each program by the handle of its process element and `records` each record type by its module's handle, never by a key or a route written out (EE-483). */
export type ProgramRequires = { readonly meetings?: readonly ElementId[]; readonly records?: readonly RecordHandle[]; readonly because?: WaitReason };
/** Why one process has to wait for another when no record it reads says so: the law or the decision that wants the order, and what it asks for (./waits.ts). */
export type WaitReason = { readonly says: string } & ({ readonly law: string } | { readonly decision: string });
/** One input of a process: a missing required input keeps its activities shut, a missing optional one lowers the grade. */
export type ProgramInput = { readonly type: string; readonly required: boolean };
/**
 * The element a program performs, as the engine reads it. The metamodel's element (functions/metamodel/element.ts) has
 * these fields and more; the engine names only these, so it imports nothing from the functions unit.
 */
export type ProgramElement = { readonly id: string; readonly level: number };
export type Program = ProgramDef & { readonly element: ProgramElement; readonly id: string };

/** A level 3 process's program. Only a level 3 element has one (B15 rule 1). */
export const process = (element: ProgramElement, def: ProgramDef): Program => {
  if (element.level !== 3) throw new Refused({ rule: "program-definition", message: `${element.id} is level ${element.level}; only a level 3 process has a program` });
  return { ...def, element, id: element.id };
};

/** How many tries an activity gets before a person is asked. An unvalidated prior, the same as B15's model. */
export const DEFAULT_TRIES = 3;

/** The derived state of one activity (B15 section 5), worked out on every read and never stored. */
export type ActivityState = "waiting" | "open" | "met" | "unmet" | "ended";

/**
 * An activity's state from the facts and from what the run has seen of it: how many times its tasks ran, whether the
 * last check failed and whether a person ended it. Pure, the statechart of B15 section 5.
 */
export const activityState = (a: Activity, f: Facts, id: string, seen: { readonly tries: number; readonly failed: boolean; readonly ended: boolean }): ActivityState =>
  f.met.has(id) ? "met" : seen.ended ? "ended" : seen.failed ? "unmet" : a.entry.holds(f) ? "open" : "waiting";

/** The places a task writes records at. Pure. */
export const writesOfTask = (t: Task): readonly string[] =>
  t.kind === "person" ? [t.writes, ...(t.puts ?? []).map((x) => x.act.place)] : t.kind === "generate" || t.kind === "label" || t.kind === "compute" ? [t.writes] : t.kind === "repository" ? [t.writes, t.keeps.place] : [];
/** Every record type a task reads or writes. */
export const placesOf = (t: Task): readonly string[] =>
  t.kind === "generate" || t.kind === "label" || t.kind === "compute" || t.kind === "person" || t.kind === "repository" ? [...new Set([...t.reads, ...writesOfTask(t)])] : t.kind === "judge" ? [t.judges] : t.kind === "sources" ? t.of : t.kind === "send" ? t.reads : [];

/** Every record type a program reads or writes, for the runner to read before each activity. */
export const typesOf = (p: Program): readonly string[] => [...new Set(Object.values(p.activities).flatMap((a) => [
  ...a.entry.reads, ...a.exit.reads, ...Object.values(a.tasks).flatMap(placesOf),
]))].toSorted();

/** Where a program is still open. Every kind is counted until it is zero (B15 rule 2). */
export type ProgramHole =
  | { readonly kind: "no-activity"; readonly at: string }
  | { readonly kind: "no-task"; readonly at: string }
  | { readonly kind: "task"; readonly at: string; readonly why: string }
  | { readonly kind: "guard"; readonly at: string }
  | { readonly kind: "check"; readonly at: string }
  | { readonly kind: "unplaced-code"; readonly at: string };

/** Every hole of a program. Pure. */
export const holesOf = (p: Program): readonly ProgramHole[] => {
  const acts = Object.entries(p.activities);
  return [
    ...(acts.length === 0 ? [{ kind: "no-activity" as const, at: p.id }] : []),
    ...acts.flatMap(([id, a]): ProgramHole[] => [
      ...(a.entry === unwritten ? [{ kind: "guard" as const, at: id }] : []),
      ...(a.exit === unchecked ? [{ kind: "check" as const, at: id }] : []),
      ...(Object.keys(a.tasks).length === 0 ? [{ kind: "no-task" as const, at: id }] : []),
      ...Object.entries(a.tasks).flatMap(([tid, t]) => t.kind === "hole" ? [{ kind: "task" as const, at: tid, why: t.reason }] : []),
    ]),
    ...(p.unplaced ?? []).map((c) => ({ kind: "unplaced-code" as const, at: `${c.from}#${c.step}` })),
  ];
};

/** The record as it stands with only the owned paths taken from the draft. Pure. */
export const mergeOwned = (current: Readonly<Record<string, unknown>>, draft: Readonly<Record<string, unknown>>, owns: readonly string[]): Record<string, unknown> => {
  const out = structuredClone(current) as Record<string, unknown>;
  for (const path of owns) {
    const keys = path.split(".");
    let from: unknown = draft;
    for (const k of keys) from = from !== null && typeof from === "object" ? (from as Record<string, unknown>)[k] : undefined;
    if (from === undefined) continue;
    let at = out;
    for (const k of keys.slice(0, -1)) {
      const next = at[k];
      at = (at[k] = next !== null && typeof next === "object" ? next : {}) as Record<string, unknown>;
    }
    at[keys[keys.length - 1] as string] = from;
  }
  return out;
};

/** The task ids below APQC: parent.N1, parent.N2 and so on (B15 rule 7). */
export const taskId = (parent: string, n: number): string => `${parent}.N${n}`;
