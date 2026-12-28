// 12.4.5.4 "Receive work product and manage/monitor case and work performed": each task a matter gives to outside counsel
// is asked of the lawyer who may start. What comes back is checked by a person, who also says who may read it. When the
// work says the business must choose something, such as to settle or to appeal, the choice is put to a person, and its day
// is handed to the owner of obligations, so that it is not missed.
//
// Not built: nothing sends the ask or brings the work in, so a person sends it and records what came back.

import { create, modify, modifyRaised, placeOf } from "../../../../../engine/program/acts.ts";
import { task, type Check, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { AuthorityNotice } from "../../../../../records/types/authority-notice.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { CounselWork } from "../../../../../records/types/counsel-work.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { InterestDeclaration } from "../../../../../records/types/interest-declaration.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../../records/types/matter-budget.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import type { CounselWork as Work, LegalMatter as Matter } from "../../../../../records/types/records.d.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { askedFor, DRAFTED_BY, freeId, idle, KEPT_TRUE, lastAsked, owed, seriesOf, toCorrect, toPut, toRaise, toReword, unput, type Ask, type Question } from "../asks.ts";
import { acting } from "../budgets.ts";
import { chosen, forCounsel, matters, nextDay, underWay } from "../matters.ts";
import { nameOf, people } from "../privacy.ts";
import { all, count, fileOf, money, named, partyName } from "../records.ts";

/** How the ids of this activity's decisions begin. */
const NAMED = { ids: ["choose-for-"] } as const;
const stageOf = (w: Work): NonNullable<Work["status"]> => w.status ?? "open";
const done = (w: Work): boolean => stageOf(w) === "resolved" || stageOf(w) === "closed";
/** The work of a matter, without what was withdrawn. */
const worksOf = (f: Facts, m: Matter): readonly Work[] => all<Work>(f, CounselWork).filter((w) => w.matter === m.id && stageOf(w) !== "withdrawn");

/** What the lawyer who may start should have been asked for: one record for each task, and another when the task changed after it was taken on. */
const wanted = (f: Facts): readonly { readonly base: string; readonly work: Omit<Work, "id"> }[] => matters(f).flatMap((m) => {
  const from = acting(f, m), next = nextDay(f, m), tasks = forCounsel(m);
  // Two tasks a person gave one id are still two tasks.
  return from === null ? [] : tasks.map((t, i) => {
    // The day a person gave the task, or an earlier one that must not be missed.
    const due = [t.due, next].filter((d) => d !== undefined).toSorted()[0], twin = tasks.slice(0, i).filter((x) => x.id === t.id).length;
    return { base: `${m.id}-${t.id}${twin ? `-${"bcdefgh"[twin - 1] ?? "z"}` : ""}-${from}`, work: { status: "open" as const, matter: m.id, from, kind: "other" as const, asked: t.what, asked_on: f.today, ...(due ? { due } : {}) } };
  });
});
type Wanted = ReturnType<typeof wanted>[number];
const lastWork = (f: Facts, { base, work }: Wanted): Work | undefined => seriesOf(all<Work>(f, CounselWork), base, (w) => w.matter === work.matter && w.from === work.from).at(-1);
const toAsk = (f: Facts): readonly Rec[] => wanted(f).flatMap((x): readonly Rec[] => {
  const last = lastWork(f, x);
  if (last && (stageOf(last) === "open" || last.asked === x.work.asked)) return [];
  const id = freeId(all<Work>(f, CounselWork), x.base);
  return [{ id, value: { id, ...x.work } satisfies Work }];
});
/** The work still owed whose day the records now set earlier. A day is only ever brought forward, so an earlier one a person wrote, or one already missed, stays as it is. */
const toChange = (f: Facts): readonly Rec[] => wanted(f).flatMap((x): readonly Rec[] => {
  const last = lastWork(f, x), due = x.work.due;
  if (!last || last.received_on || done(last) || stageOf(last) === "withdrawn" || !due || (last.due !== undefined && last.due <= due)) return [];
  return [{ id: last.id, value: { ...last, due } satisfies Work }];
});

const workReads = [CounselWork, Party, People, Supplier, Contract, InterestDeclaration, MatterBudget, AuthorityNotice, Obligation] as const;
/** Writes down what each lawyer is asked for. */
export const askWork = task.code.compute({
  title: "Write down what the lawyer is asked for",
  act: create(CounselWork),
  reads: [LegalMatter],
  mayRead: [DecisionRecord, ...workReads],
  compute: toAsk,
});
/** Keeps the day of open work in step with the days on record. */
export const changeWork = task.code.compute({
  title: "Bring the day of open work forward when an earlier one is set",
  act: modify(CounselWork, ["due"]),
  reads: [LegalMatter],
  mayRead: [DecisionRecord, ...workReads],
  compute: toChange,
});

const arrived = (w: Work): boolean => w.received_on !== undefined && !done(w);
/** A piece of work as the person who checks it reads it. */
export const workInWords = (r: Rec, f: Facts): string => {
  const w = r.value as Work;
  return [
    `${partyName(f, w.from)} was asked: ${w.asked}`, `Handed over on ${w.received_on}${w.due ? `, due on ${w.due}` : ""}.${w.document ? ` The document is ${w.document}.` : " No document is named."}`,
    `Where the matter stands: ${w.stands ?? "they do not say"}`, ...(w.next ? [`What comes next: ${w.next}`] : []), ...(w.likely_end ? [`How it will likely end: ${w.likely_end}`] : []), ...(w.could_cost ? [`What it could cost: ${money(w.could_cost)}`] : []),
    ...(w.unbilled ? [`Done and not billed yet: ${money(w.unbilled)}`] : []), ...(w.next_cost ? [`What the next period will cost: ${money(w.next_cost)}`] : []),
    ...(w.choices?.length ? ["What the business must choose:", ...w.choices.map((c) => `- ${c.choice}, by ${c.by}`)] : []),
    `The people on record who may read it: ${people(f).length ? named(people(f).map((p) => `${p.name} (\`${p.id}\`)`)) : "nobody is on record"}.`,
  ].join("\n");
};

/** The task a person settles: whether the work answers what was asked, and who may read it. */
export const checkWork = task.person({
  title: "Check each piece of work a lawyer handed over",
  act: modify(CounselWork, ["status", "kind", "check_found", "readers", "next", "received_on"]),
  reads: [CounselWork],
  mayRead: [Party, People],
  asks: { id: "check-counsel-work", text: "A lawyer handed over this work. Does it answer what was asked? With a yes, write in `check_found` what you found, and in `readers` the ids of the people who may read it, so that it stays between the business and its lawyer. Both are needed before the yes counts. With a no, say what is missing, and it is asked for again." },
  fill: ["check_found", "readers"],
  confirm: { status: "resolved" },
  // The lawyer still owes it, so it has not been handed over.
  reject: (why) => ({ received_on: undefined, next: `Sent back${why ? `: ${why}` : ""}` }),
  only: (r) => arrived(r.value as Work) && r.value["status"] === "in-progress",
  shows: workInWords,
});

type Choice = NonNullable<Work["choices"]>[number];
/** The work that says the business must choose something, while a day to choose is still ahead and the matter has not ended. The days that passed stay in, so that a passing day changes no question. */
const choosing = (f: Facts): readonly { readonly m: Matter; readonly w: Work; readonly choices: readonly Choice[]; readonly next: string }[] => matters(f).filter((m) => underWay(m) || m.status === "resolved").flatMap((m) => worksOf(f, m).flatMap((w) => {
  const choices = (w.choices ?? []).toSorted((a, b) => a.by.localeCompare(b.by)), next = choices.find((c) => c.by >= f.today)?.by;
  return w.received_on && next ? [{ m, w, choices, next }] : [];
}));
const chooseOn = (m: Matter, w: Work): { readonly base: string; readonly on: readonly string[] } => ({ base: `choose-for-${w.id}`, on: [fileOf(LegalMatter, m.id), fileOf(CounselWork, w.id)] });
const NOTHING = "none-of-these";
/** A short mark of a text, which changes when the text does and says nothing of what it holds. */
const mark = (t: string): string => ([...t].reduce((h, c) => Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0, 2166136261) % 1679616).toString(36).padStart(4, "0");
const choiceId = (c: Choice, i: number): string => `choice-${i + 1}-by-${c.by}-${mark(c.choice)}`;
/**
 * What the business must choose, put to a person once the lawyer has said it. A lawyer's advice is private, so the
 * question gives the number and day of each choice, and the person reads the work for what it is. The answer names the
 * day and carries a mark of the words, so that it is asked again when either changes.
 */
const questions = (f: Facts): readonly Question[] => choosing(f).map(({ m, w, choices, next }): Question => ({
  ...chooseOn(m, w), exact: true, class: "legal-or-terms", question: `What does the business choose in ${nameOf(m)}, by ${next}?`,
  candidates: [...choices.map((c, i) => ({ id: choiceId(c, i), label: `Choice ${i + 1} in ${w.id}, by ${c.by}`, proposed_by: DRAFTED_BY })), { id: NOTHING, label: "None of these", proposed_by: DRAFTED_BY }],
  reasons: [{ kind: "context", claim: `${partyName(f, w.from)} says the business must choose. Read the choices of ${w.id} in their order of days`, citations: chooseOn(m, w).on.map((ref) => ({ ref })) }],
  due: `${next}T00:00:00Z`,
}));
/** Puts each choice to a person. */
export const putChoice = task.code.compute({
  title: "Ask a person for each choice the lawyer says is due",
  act: create(DecisionRecord, "id", NAMED),
  reads: [LegalMatter],
  mayRead: [CounselWork, DecisionRecord, Party, People],
  compute: (f) => toPut(f, questions(f)),
});
/** Keeps an open choice in step with what the lawyer says. */
export const updateWorkChoice = task.code.compute({
  title: "Bring each open choice up to date",
  act: modify(DecisionRecord, KEPT_TRUE, NAMED),
  reads: [LegalMatter],
  mayRead: [CounselWork, DecisionRecord, Party, People],
  compute: (f) => toReword(f, questions(f)),
});

const chooseBy = (m: Matter, choices: readonly Choice[]): string => `must choose in ${nameOf(m)} by ${named([...new Set(choices.map((c) => c.by))])}.`;
/** The days by which the business must choose. A changed day is asked for again. */
const days = (f: Facts): readonly Ask[] => choosing(f).map(({ m, w, choices }): Ask => ({
  wants: Obligation, matter: m, on: [CounselWork, w.id], from: "12.4.5.4",
  about: `${partyName(f, w.from)} says the business ${chooseBy(m, choices)} ${w.id} says what.`, figure: chooseBy(m, choices),
}));
/** The days asked for whose last day has passed. They stay as they were asked. */
const kept = (f: Facts, m: Matter): readonly Ask[] => worksOf(f, m).filter((w) => !choosing(f).some((x) => x.w.id === w.id)).flatMap((w): readonly Ask[] => {
  const a: Ask = { wants: Obligation, matter: m, on: [CounselWork, w.id], from: "12.4.5.4", about: "" }, r = askedFor(f, a);
  return r ? [{ ...a, about: r.about }] : [];
});
/** Asks for each such day to be kept. */
export const askDates = task.code.compute({
  title: "Ask for each day a choice is due to be kept",
  act: create(Request),
  reads: [LegalMatter],
  mayRead: [CounselWork, Request, Party, People],
  compute: (f) => toRaise(f, days(f)),
});
/** Corrects a day while nobody has answered. */
export const correctDates = task.code.compute({
  title: "Correct a day that changed",
  act: modifyRaised(Request, ["about"]),
  reads: [LegalMatter],
  mayRead: [CounselWork, Request, Party, People],
  compute: (f) => matters(f).flatMap((m) => toCorrect(f, "12.4.5.4", m, days(f).concat(kept(f, m)))),
});

/** What is late, unread or asked of the wrong lawyer in one matter. */
const slips = (f: Facts, m: Matter): readonly string[] => {
  const c = chosen(f, m), known = new Set(people(f).map((p) => p.id)), here = wanted(f).filter((x) => x.work.matter === m.id);
  const asked = new Map(here.flatMap((x) => { const w = lastWork(f, x); return w ? [[w.id, x.work.asked] as const] : []; }));
  const gone = here.flatMap((x) => { const w = lastWork(f, x); return w && stageOf(w) === "withdrawn" && w.asked === x.work.asked ? [`${w.id} was withdrawn, and the matter still gives it to ${partyName(f, w.from)}, so write a new record for it or change the matter's tasks`] : []; });
  return [...gone, ...worksOf(f, m).flatMap((w): readonly string[] => {
    const who = partyName(f, w.from), left = c.is !== "waiting" && c.is !== "not-asked" && !(c.is === "party" && c.party === w.from) && w.from !== m.counsel;
    const strangers = (w.readers ?? []).filter((r) => known.size > 0 && !known.has(r));
    return [
      ...(left && !done(w) && !w.received_on ? [`${w.id} is still asked of ${who}, who no longer acts, so tell them to stop`]
        : !done(w) && !w.received_on ? [asked.size && !asked.has(w.id) ? `${w.id} is no longer among the matter's tasks, so tell them to stop or let ${who} finish it` : `${who} still owes ${w.id}${w.due && w.due < f.today ? `, which was due on ${w.due}` : ""}`] : []),
      ...(!done(w) && asked.has(w.id) && asked.get(w.id) !== w.asked ? [`${w.id} asks for something else than the matter says now, so correct the one that is wrong`] : []),
      ...(arrived(w) && stageOf(w) === "open" ? [`${w.id} was handed over and is still marked open, so set it to in-progress and it is put to a person to check`] : []),
      ...(arrived(w) && stageOf(w) === "in-progress" ? [`${w.id} is not checked, because an answer lacked \`check_found\` or \`readers\``] : []),
      ...(done(w) && !w.check_found?.trim() ? [`${w.id} was checked, and nobody wrote what was found`] : []),
      ...(strangers.length ? [`${named(strangers)} may read ${w.id} and ${strangers.length === 1 ? "is" : "are"} not among the business's people`] : []),
      ...(lastAsked(f, chooseOn(m, w))?.status === "decided" ? [] : (w.choices ?? []).filter((x) => x.by < f.today).map((x) => `a day to choose in ${w.id} was ${x.by}, and nobody chose`)),
    ];
  })];
};

/** The activity's exit check: each task given to counsel was asked for, and what is owed, late or unread is named. */
export const received: Check = {
  says: "every task given to a lawyer was asked for, and every piece of work handed over was checked",
  reads: [LegalMatter, DecisionRecord, Request, ...workReads].map(placeOf),
  check: (f) => {
    const late = [...toAsk(f), ...toChange(f)].map((r) => r.id).concat(unput(f, questions(f)), owed(f, "12.4.5.4", matters(f), days(f).concat(matters(f).flatMap((m) => kept(f, m)))));
    if (late.length) return { ok: false, why: `${named(late)} ${late.length === 1 ? "is" : "are"} not asked as the records stand` };
    const mine = matters(f).flatMap((m) => worksOf(f, m)), lowers = [
      ...matters(f).flatMap((m) => slips(f, m)),
      ...questions(f).flatMap((q) => {
        const d = lastAsked(f, q);
        if (d?.status === "decided") return d.candidates?.some((c) => c.id === d.answer) ? [] : [`the answer to ${d.id} is none of its choices, so answer it again`];
        return d ? [d.status === "withdrawn" ? `${d.id} was withdrawn, and its day is still ahead` : `${d.id} waits for a person to decide`] : [];
      }),
      ...matters(f).flatMap((m) => idle(f, "choose-for-", fileOf(LegalMatter, m.id), questions(f))).map((id) => `${id} is still open, and its last day has passed or the work changed, so withdraw it`),
    ];
    return { ok: true, why: mine.length ? `${count(mine.length, "piece")} of work asked for, ${mine.filter(done).length} checked` : "no work is asked of a lawyer yet", ...(lowers.length ? { lowers: lowers.join("; ") } : {}) };
  },
};
