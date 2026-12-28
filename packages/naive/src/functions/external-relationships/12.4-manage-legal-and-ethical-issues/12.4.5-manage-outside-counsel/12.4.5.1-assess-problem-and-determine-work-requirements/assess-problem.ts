// 12.4.5.1 "Assess problem and determine work requirements": each legal matter says what happened, what the question is and
// which tasks the business does itself or gives to outside counsel, before a lawyer sees it. Code gathers the facts, the
// dates and what the matter turns on from the records, and writes a plain start where nobody wrote the question or the
// tasks. A person writes the rest: no AI model sees a legal matter, not even one that somebody says is not private (EE-709).
//
// A person agrees each matter, because it settles what a lawyer is hired for. Their yes takes the matter on. A no leaves
// it as it was with an empty list of tasks, which says that nobody agreed any, so nobody is asked the same thing twice:
// once somebody writes the tasks, it is put to a person again.

import { modify, placeOf } from "../../../../../engine/program/acts.ts";
import { task, type Check, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { AuthorityNotice } from "../../../../../records/types/authority-notice.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import type { Contract as Agreement, LegalMatter as Matter, Risk as RiskRecord } from "../../../../../records/types/records.d.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { agreed, daysOf, daysOnRecord, dutiesOf, matters, noticesOf, underWay } from "../matters.ts";
import { AGAINST_SOMEONE, nameOf, people } from "../privacy.ts";
import { all, count, money, named, routeOf } from "../records.ts";

type Tasks = NonNullable<Matter["tasks"]>;
type Fact = NonNullable<Matter["facts"]>[number];

/** What the records say about a matter. */
const known = (f: Facts, m: Matter) => ({
  risk: all<RiskRecord>(f, Risk).find((r) => r.id === m.risk), notices: noticesOf(f, m), duties: dutiesOf(f, m),
  contracts: all<Agreement>(f, Contract).filter((c) => m.counterparty !== undefined && c.counterparty === m.counterparty && c.status !== "draft" && c.status !== "void"),
});

/** A text without the full stop at its end, to put inside a sentence. */
const inside = (t: string): string => t.trim().replace(/[.]+$/, "");
/** A text as a sentence, with one full stop at its end. */
const stop = (t: string): string => `${inside(t)}.`;
/** What a matter says while no record says what losing it would cost. It says when, because a sum may be written down later. */
const COST_UNSAID = "When this was written, nothing on record said what losing this would cost";
/** Whether a record says what losing a matter would cost: the matter states what is at stake, or a notice demands a sum. */
const costOnRecord = (m: Matter, notices: ReturnType<typeof noticesOf>): boolean => m.exposure !== undefined || notices.some((n) => (n.amount?.value ?? 0) > 0);
/** The parts code settles from the records, for each one the matter does not say yet. */
const settledPart = (f: Facts, m: Matter): Pick<Matter, "facts" | "turns_on" | "dates" | "could_lose"> => {
  const { risk, notices, duties, contracts } = known(f, m);
  const facts: readonly Fact[] = [
    { fact: `${stop(m.name)} Kind of matter: ${m.matter_type}${m.opened_on ? `, opened on ${m.opened_on}` : ""}${m.forum ? `, before ${m.forum}` : ""}.` },
    ...(m.summary ? [{ fact: stop(m.summary) }] : []),
    ...(risk ? [{ fact: `The risk it was opened for: ${stop(risk.title)} Cause: ${stop(risk.cause)} What it would do: ${stop(risk.consequence)}`, evidence: [routeOf(Risk, risk.id)] }] : []),
    ...notices.map((n) => ({ fact: `${n.authority} sent a notice on ${n.received_on}: ${stop(n.subject)}`, evidence: [routeOf(AuthorityNotice, n.id)] })),
  ];
  const turnsOn = [...duties.map((o) => routeOf(Obligation, o.id)), ...contracts.map((c) => routeOf(Contract, c.id))], dates = daysOnRecord(f, m);
  return {
    facts: m.facts?.length ? m.facts : [...facts],
    ...(m.turns_on?.length ? { turns_on: m.turns_on } : turnsOn.length ? { turns_on: turnsOn } : {}),
    ...(m.dates?.length ? { dates: m.dates } : dates.length ? { dates: [...dates] } : {}),
    ...(m.could_lose === undefined && !costOnRecord(m, notices) ? { could_lose: COST_UNSAID } : {}),
  };
};

/** Whether a person turned down what was written for a matter, and nobody wrote its tasks since. */
const turnedDown = (m: Matter): boolean => m.tasks?.length === 0;
/** The open matters that do not say yet what a person has to agree. */
const unsaid = (f: Facts): readonly Matter[] => matters(f).filter((m) => (m.status ?? "open") === "open" && !turnedDown(m) && !(m.facts?.length && m.question && m.tasks));
/** What this activity writes on a matter before a person agrees it. */
const WORKED_OUT = ["facts", "question", "turns_on", "could_lose", "could_win", "dates", "tasks"] as const;
const mayRead = [Party, People, Risk, AuthorityNotice, Obligation, Contract] as const;

/** Writes the facts of a matter, and a plain start where nobody wrote its question or its tasks. A person writes the rest. */
export const startMatter = task.code.compute({
  title: "Gather the facts of a matter, and start one nobody worked out",
  act: modify(LegalMatter, WORKED_OUT),
  reads: [LegalMatter],
  mayRead,
  compute: (f) => unsaid(f).map((m): Rec => ({ id: m.id, value: {
    ...m, ...settledPart(f, m), question: m.question ?? "What must the business do in this matter?",
    tasks: m.tasks ?? [{ id: "answer", what: "Answer the question above", done_by: "outside-counsel", knowledge: `${m.matter_type} law` }],
  } satisfies Matter })),
});

/** A matter as the person who agrees it reads it. */
export const matterInWords = (r: Rec, f: Facts): string => {
  const m = r.value as Matter, staff = people(f);
  const by = (t: Tasks[number]): string => t.done_by === "outside-counsel" ? `for a lawyer${t.knowledge ? `, who must know this: ${inside(t.knowledge)}` : ""}` : t.person ? `for ${staff.find((p) => p.id === t.person)?.name ?? t.person}` : "for the business, and nobody is named yet";
  return [
    "What happened:", ...(m.facts ?? []).map((x) => `- ${x.fact}${x.evidence?.length ? ` (${named(x.evidence)})` : ""}`), `The question: ${m.question}`,
    ...(m.could_lose ? [`What the business could lose: ${stop(m.could_lose)}`] : []), ...(m.could_win ? [`What it could win: ${stop(m.could_win)}`] : []),
    ...(m.turns_on?.length ? [`It turns on: ${named(m.turns_on)}`] : []), ...(m.exposure ? [`At stake: ${money(m.exposure)}.`] : []),
    ...(m.hold ? [`Records to keep: ${stop(m.hold)}`] : []), ...(m.dates ?? []).map((d) => `By ${d.on}: ${d.what}`),
    "The tasks:", ...(m.tasks ?? []).map((t) => `- ${stop(t.what)} It is ${by(t)}${t.due ? `, due on ${t.due}` : ""}. ${t.cost ? `It may cost ${money(t.cost)}.` : "Nobody has said what it may cost."} (\`${t.id}\`)`),
  ].join("\n");
};
/** Why a yes to a matter cannot stand: no task at all, or two nobody can tell apart. */
const unfit = (r: Rec): string | null => {
  const ids = ((r.value as Matter).tasks ?? []).map((t) => t.id), twice = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  return !ids.length ? "it lists no task, so say no to leave the matter to somebody who writes them" : twice.length ? `two tasks have the id ${named(twice)}, so give each its own` : null;
};
/** The matter as it stands on file, without what a draft would change. */
const onFile = (f: Facts, id: string): Matter | undefined => all<Matter>(f, LegalMatter).find((m) => m.id === id);

/** The task a person settles: what the question is, and which work goes outside. */
export const agreeMatter = task.person({
  title: "Agree what each matter is about and who does the work",
  act: modify(LegalMatter, ["status", ...WORKED_OUT]),
  reads: [LegalMatter],
  mayRead: [People],
  asks: { id: "agree-legal-matter", text: "This settles what a lawyer would be hired for. Read what happened, the question and the tasks, and correct any of them with your yes. Give each task to the business or to outside counsel, name the person for each task the business keeps, and say what each may cost. Other functions see the `id` of a task, so put nothing private in it. A no leaves the matter as it was, and nobody is hired until somebody writes its tasks." },
  fill: ["facts", "question", "tasks"],
  mayFill: ["could_lose", "could_win", "turns_on", "dates"],
  confirm: { status: "in-progress" },
  reject: (_why, r, f) => { const was = onFile(f, r.id); return { ...Object.fromEntries(WORKED_OUT.map((k) => [k, was?.[k]])), tasks: [] }; },
  only: (r) => { const m = r.value as Matter; return (m.status ?? "open") === "open" && Boolean(m.question) && Boolean(m.tasks?.length); },
  shows: matterInWords,
  refuses: unfit,
});

/** What an agreed matter leaves open, the days that matter most first. */
const gaps = (f: Facts, m: Matter): readonly string[] => {
  const staff = new Set(people(f).map((p) => p.id)), tasks = m.tasks ?? [], ids = tasks.map((t) => t.id);
  const nobody = tasks.filter((t) => t.done_by === "business" && !t.person), strangers = tasks.filter((t) => t.person && staff.size && !staff.has(t.person)), uncosted = tasks.filter((t) => !t.cost);
  return [
    ...daysOf(f, m).filter((d) => d.on < f.today).map((d) => `the day for "${d.what}" was ${d.on}, and nothing says it was met`),
    ...daysOnRecord(f, m).filter((d) => d.on >= f.today && !m.dates?.some((x) => x.on === d.on && x.from === d.from)).map((d) => `"${d.what}" is due on ${d.on}, which ${nameOf(m)} does not say`),
    ...(tasks.length ? [] : [`${nameOf(m)} is taken on and lists no task, so nobody is asked to do anything`]),
    ...nobody.map((t) => `${nameOf(m)} names nobody for ${t.id}`),
    ...strangers.map((t) => `${nameOf(m)} gives ${t.id} to ${t.person}, who is not among the business's people`),
    ...(uncosted.length ? [`${nameOf(m)} does not say what ${named(uncosted.map((t) => t.id))} may cost`] : []),
    ...(new Set(ids).size < ids.length ? [`${nameOf(m)} gives two tasks the same id`] : []),
    ...(AGAINST_SOMEONE.has(m.matter_type) && !m.hold ? [`${nameOf(m)} does not say in its \`hold\` which records must be kept`] : []),
  ];
};

/** The activity's exit check: every matter under way says what a person has to agree, and what is still open is named. */
export const assessed: Check = {
  says: "every matter under way says what happened, what the question is and who does what",
  reads: [LegalMatter, Party, People, AuthorityNotice, Obligation].map(placeOf),
  check: (f) => {
    const open = matters(f).filter(underWay), none = unsaid(f).map((m) => m.id);
    if (none.length) return { ok: false, why: `${named(none)} ${none.length === 1 ? "does" : "do"} not say what happened, what the question is or who does what` };
    const lowers = open.flatMap((m) => agreed(m) ? gaps(f, m) : [turnedDown(m) ? `a person turned down what was written for ${nameOf(m)}, so it waits for somebody to write its question and tasks` : `${nameOf(m)} waits for a person to agree it`]);
    const cost = open.flatMap((m) => m.exposure ?? []);
    return { ok: true, why: `${count(open.length, "matter")} under way${cost.length ? `, with ${cost.map(money).join(" and ")} at stake` : ""}`, ...(lowers.length ? { lowers: lowers.join("; ") } : {}) };
  },
};
