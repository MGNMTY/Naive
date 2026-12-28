// 12.4.5.6 "Track legal activity/performance": how each matter stands against what was agreed. Every figure is worked out
// from the bills, the budget and the work each time it is read, and none is stored.

import { placeOf } from "../../../../../engine/program/acts.ts";
import type { Check, Facts } from "../../../../../engine/program/program.ts";
import { CounselWork } from "../../../../../records/types/counsel-work.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../../records/types/matter-budget.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import type { CounselWork as Work, LegalMatter as Matter } from "../../../../../records/types/records.d.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { costsOf, firmOn } from "../bills.ts";
import { acceptedBudget, totalOf } from "../budgets.ts";
import { firmsOf, matters, otherMatters } from "../matters.ts";
import { nameOf } from "../privacy.ts";
import { all, amounts, count, money, named, partyName, sums, type Money } from "../records.ts";

export type LegalPerformance = {
  readonly matter: string;
  readonly billed: readonly Money[];
  readonly agreed: readonly Money[] | null;
  /** The currencies in which the bills are over the accepted budget, each with what it is over by. */
  readonly over: readonly Money[];
  readonly work: { readonly asked: number; readonly checked: number; readonly late: number };
  /** How the lawyer said it would end, and how it ended, for a person to compare. */
  readonly predicted: string | null;
  readonly outcome: string | null;
};

/** How one matter stands with the firm that acts in it. Pure. */
export const legalPerformance = (f: Facts, m: Matter, party: string): LegalPerformance => {
  const billed = sums(costsOf(f, m).filter((b) => firmOn(f, b) === party).map((b) => b.payable_amount)), b = acceptedBudget(f, m, party), agreed = b ? totalOf(b) : null;
  const work = all<Work>(f, CounselWork).filter((w) => w.matter === m.id && w.from === party && w.status !== "withdrawn");
  return {
    matter: m.id, billed, agreed,
    over: agreed === null ? [] : billed.flatMap((x) => { const a = agreed.find((y) => y.currency === x.currency)?.value ?? 0; return x.value > a ? [{ value: Math.round((x.value - a) * 100) / 100, currency: x.currency }] : []; }),
    work: {
      asked: work.length, checked: work.filter((w) => w.status === "resolved" || w.status === "closed").length,
      late: work.filter((w) => w.due !== undefined && (w.received_on ?? f.today) > w.due).length,
    },
    predicted: work.toSorted((x, y) => (x.received_on ?? "").localeCompare(y.received_on ?? "")).findLast((w) => w.likely_end)?.likely_end ?? null,
    outcome: m.outcome ?? null,
  };
};

/** What a firm did in the business's other matters, in words, or null when it acted in none. */
export const performanceWith = (f: Facts, firm: string): string | null => {
  const rows = otherMatters(f).filter((m) => firmsOf(f, m).includes(firm)).map((m) => legalPerformance(f, m, firm));
  if (!rows.length) return null;
  const late = rows.reduce((n, r) => n + r.work.late, 0), over = rows.filter((r) => r.over.length).length;
  return `acts or acted in ${count(rows.length, "other matter")}: ${over} over the accepted budget, ${count(late, "piece")} of work late`;
};

/** The activity's exit check: each engaged matter can be read against its budget, and one that slips is named. */
export const tracked: Check = {
  says: "every matter a lawyer acts in is held against its budget and its work",
  reads: [LegalMatter, MatterBudget, CounselWork, Invoice, DecisionRecord, Party, People, Supplier].map(placeOf),
  check: (f) => {
    const rows = matters(f).flatMap((m) => { return firmsOf(f, m).map((p) => ({ m, p, r: legalPerformance(f, m, p) })); });
    const said = rows.map(({ m, p, r }) => `${partyName(f, p)} in ${nameOf(m)}: ${r.billed.length ? amounts(r.billed) : "nothing"} billed${r.agreed ? ` of ${amounts(r.agreed)} agreed` : ", with no accepted budget"}, ${count(r.work.asked, "piece")} of work asked for and ${r.work.checked} checked`);
    const lowers = rows.flatMap(({ m, r }) => [...r.over.map((x) => `${nameOf(m)} is ${money(x)} over the accepted budget`), ...(r.work.late ? [`${count(r.work.late, "piece")} of work late in ${nameOf(m)}`] : [])]);
    return { ok: true, why: said.length ? named(said) : "no lawyer from outside acts in this matter", ...(lowers.length ? { lowers: lowers.join("; ") } : {}) };
  },
};
