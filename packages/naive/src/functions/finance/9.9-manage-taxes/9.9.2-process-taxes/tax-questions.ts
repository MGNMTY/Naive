// The tax questions the books raise (9.9.2.1): income booked by hand that says nothing on tax. Code works out what each
// answer would cost and by when, a model says the options in words, and only a person answers.
import type { Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { leftOut, rounded } from "../../figures-and-words.ts";
import { plain, type Findings } from "../../findings.ts";
import { valuesOf } from "../../records-of-a-run.ts";
import { choosing, type Choice } from "../tax-decisions.ts";
import { byId, dueOf, isBooked, isOften, isSalesTax, nameOfTax, NO_STRATEGY, periodBefore, refOf, strategyOf, sum, taxDuties, taxLines, type Due, type Money } from "../tax-records.ts";

const nothing: Findings = { wants: [], lacks: [], figures: {} };
const unique = (xs: readonly string[]): readonly string[] => [...new Set(xs)];

const isIncome = (account: string): boolean => /income|revenue|sales?\b/i.test(account);
/** The income an entry books by hand with no word on tax. One a bill or a payment raised has its tax settled there. */
const incomeOf = (e: JournalEntry): Money | null => {
  const credits = e.lines.flatMap((l) => l.credit && isIncome(l.account) ? [l.credit] : []), [first] = credits;
  if (!first || !isBooked(e) || e.source || e.reverses || taxLines(e).length || credits.some((c) => c.currency !== first.currency)) return null;
  return { value: sum(credits.map((c) => c.value)), currency: first.currency };
};
interface Question { readonly entry: JournalEntry; readonly income: Money }
interface Rated { readonly reg: TaxRegistration; readonly rate: number; readonly next: Exclude<Due, { readonly lacks: string }> }
const questionsOf = (f: Facts): { readonly lacks: readonly string[] } | { readonly rated: readonly Rated[]; readonly questions: readonly Question[]; readonly unexplained: readonly string[] } | null => {
  const regs = valuesOf(f, TaxRegistration).filter((r) => isSalesTax(r) && r.status !== "retired" && !r.exemption_reason).toSorted(byId);
  if (!regs.length) return null;
  const all = regs.map((reg) => ({ reg, next: next(f, reg) })), rated = all.flatMap(({ reg, next: n }) => reg.rate_percent === undefined || "lacks" in n ? [] : [{ reg, rate: reg.rate_percent, next: n }]);
  if (!rated.length) return { lacks: all.flatMap(({ reg, next: n }) => [...(reg.rate_percent === undefined ? [`the rate on the tax registration ${reg.id}`] : []), ...("lacks" in n ? [n.lacks] : [])]) };
  if (!strategyOf(f)) return { lacks: [NO_STRATEGY] };
  // What an earlier return already settled is not asked again.
  const since = rated.map(({ reg, next: n }) => { const often = "due" in n ? [reg.filing_frequency, n.duty?.recurrence].find(isOften) : undefined; return "due" in n && often ? periodBefore(often, n.due).start : ""; }).toSorted()[0] ?? "";
  const open = valuesOf(f, JournalEntry).toSorted(byId).flatMap((entry) => { const income = entry.entry_date >= since ? incomeOf(entry) : null; return income ? [{ entry, income }] : []; }), questions = open.filter((q) => q.entry.explanation), unexplained = open.filter((q) => !q.entry.explanation).map((q) => q.entry.id);
  return unexplained.length && !questions.length ? { lacks: unexplained.map((id) => `what the journal entry ${id} was for, in its explanation`) } : { rated, questions, unexplained };
};
/** The next return, where a registration with no date still lets a question be asked. */
const next = (f: Facts, r: TaxRegistration): Due => !r.next_due && !taxDuties(f).length ? { none: true } : dueOf(f, r);
const optionId = (rated: readonly Rated[], r: Rated): string => rated.length === 1 ? "taxed" : `taxed-${r.reg.id}`;
const costOf = (income: Money, rate: number): number => rounded(income.value * rate / 100);
const questionChoices = (f: Facts): readonly Choice[] => {
  const found = questionsOf(f), strategy = strategyOf(f);
  if (!found || "lacks" in found || !strategy) return [];
  const { rated } = found, duties = rated.flatMap((r) => "due" in r.next && r.next.duty ? [r.next.duty] : []), due = rated.flatMap((r) => "due" in r.next ? [r.next.due] : []).toSorted()[0];
  return found.questions.map(({ entry, income }): Choice => ({
    id: `tax-question-${entry.id}`, settled: due ? { due: `${due}T00:00:00Z` } : {},
    options: [...rated.map((r) => ({ id: optionId(rated, r), means: `${nameOfTax(r.reg)} falls on it, which costs ${costOf(income, r.rate)} ${income.currency}.` })), { id: "not-taxed", means: "No tax falls on it, and it costs nothing now." }],
    shows: {
      entry: { ref: refOf(JournalEntry, entry.id), what: entry.memo, explanation: entry.explanation, booked_on: entry.entry_date, lines: entry.lines, amount: `${income.value} ${income.currency}` },
      taxes: rated.map((r) => ({ ref: refOf(TaxRegistration, r.reg.id), tax: nameOfTax(r.reg), place: r.reg.jurisdiction, rate_percent: r.rate, costs: `${costOf(income, r.rate)} ${income.currency}` })),
      duties: duties.map((o) => ({ ref: refOf(Obligation, o.id), law: o.basis, authority: o.authority, due: o.due_date, if_missed: o.cure })), strategy: { ref: refOf(DecisionRecord, strategy.id), question: strategy.question, answer: strategy.answer },
    },
    refs: [refOf(JournalEntry, entry.id), refOf(DecisionRecord, strategy.id), ...rated.map((r) => refOf(TaxRegistration, r.reg.id)), ...duties.map((o) => refOf(Obligation, o.id))],
    must: unique([...(entry.memo ? [plain(entry.memo)] : []), plain(entry.explanation ?? ""), String(income.value), ...rated.flatMap((r) => [`${costOf(income, r.rate)} ${income.currency}`, `${r.rate} percent`]), strategy.answer, ...duties.map((o) => o.basis)]),
  }));
};
const questionFindings = (f: Facts): Findings => {
  const found = questionsOf(f);
  if (!found) return { ...nothing, ready: true };
  if ("lacks" in found) return { ...nothing, lacks: found.lacks };
  return {
    ...nothing, ready: true, notes: leftOut(found.unexplained, "the entry does not say what it was for"),
    figures: { "The tax each option would cost": Object.fromEntries(found.questions.map(({ entry, income }) => [entry.id, { ...Object.fromEntries(found.rated.map((r) => [optionId(found.rated, r), costOf(income, r.rate)])), "not-taxed": 0 }])) },
  };
};
export const taxQuestions = choosing({ from: "9.9.2.1", reads: [JournalEntry, TaxRegistration, Obligation, DecisionRecord], find: questionFindings }, "tax-question-", questionChoices);
