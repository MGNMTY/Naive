// 12.4.5.2 "Engage/Retain outside counsel if necessary": when a person has given work of a matter to outside counsel, code
// lays the choice before a person as one decision, with every law firm on record, whether the business approved it, how it
// did before and what the work may cost. The person decides through the decision's own path. A program never does.
//
// Once a firm is chosen, the owner of contracts is asked for the agreement. No work goes to the firm until the
// agreement is in force and the firm has said whom else it acts for, because a lawyer who acts for the other side cannot
// act for the business.

import { create, modify, modifyRaised, placeOf } from "../../../../../engine/program/acts.ts";
import { task, type Check, type Facts } from "../../../../../engine/program/program.ts";
import { wantIn } from "../../../../../engine/program/request-id.ts";
import { AuthorityNotice } from "../../../../../records/types/authority-notice.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { CounselWork } from "../../../../../records/types/counsel-work.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { InterestDeclaration } from "../../../../../records/types/interest-declaration.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../../records/types/matter-budget.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import type { Budget as BudgetRecord, DecisionRecord as Decision, LegalMatter as Matter, Supplier as SupplierRecord } from "../../../../../records/types/records.d.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { DRAFTED_BY, idle, KEPT_TRUE, overtaken, owed, toCorrect, toPut, toRaise, toReword, unput, type Ask, type Question } from "../asks.ts";
import { sellsLegalWork } from "../bills.ts";
import { beforeStart, chosen, contractWith, engageId, engageOn, forCounsel, matters, nextDay, NONE, supplierOf, underWay } from "../matters.ts";
import { nameOf } from "../privacy.ts";
import { all, amounts, count, fileOf, named, partyName, sums } from "../records.ts";
import { performanceWith } from "../12.4.5.6-track-legal-activity-performance/legal-performance.ts";

/** How the ids of this activity's decisions begin. */
const NAMED = { ids: ["engage-counsel-for-"] } as const;
type Reason = NonNullable<Decision["reasons"]>[number];
type Candidate = NonNullable<Decision["candidates"]>[number];
const usable = (s: SupplierRecord): boolean => s.status !== "suspended" && s.status !== "retired";

/** The law firms a matter could go to: every supplier of legal work a person has not suspended, and the firm the matter names. */
export const firms = (f: Facts, m: Matter): readonly string[] => {
  const own = m.counsel ? supplierOf(f, m.counsel) : null;
  return [...new Set([
    ...(m.counsel && (!own || usable(own)) ? [m.counsel] : []),
    ...all<SupplierRecord>(f, Supplier).filter((s) => usable(s) && sellsLegalWork(s)).flatMap((s) => s.party ?? []),
  ])].filter((p) => p !== m.counterparty);
};

/** What the business's budgets plan for legal work from this month on, or null when none does. */
const planned = (f: Facts): { readonly said: string; readonly id: string } | null => {
  const month = f.today.slice(0, 7), b = all<BudgetRecord>(f, Budget).find((x) => x.scenario === "base" && x.end >= month);
  const lines = b?.lines.filter((l) => l.kind === "spend" && l.period >= month && /\b(law|legal|lawyers?|counsel|attorneys?|solicitors?)\b/i.test(l.category)) ?? [];
  return b && lines.length ? { id: b.id, said: `${amounts(sums(lines.map((l) => ({ value: l.amount, currency: b.currency }))))} is planned for legal work from ${month} to ${b.end}` } : null;
};

/** What a person should know about one firm before choosing it. */
const about = (f: Facts, party: string): readonly Reason[] => {
  const who = partyName(f, party), s = supplierOf(f, party), before = performanceWith(f, party), cites = s ? { citations: [{ ref: fileOf(Supplier, s.id) }] } : {};
  return [
    !s || s.status === "candidate" ? { kind: "context", claim: `Nobody has approved ${who} as a supplier yet`, ...cites }
      : s.status === "conditional" ? { kind: "against", claim: `${who} was approved as a supplier with findings still open`, ...cites }
      : { kind: "for", claim: `${who} is an approved supplier`, ...cites },
    ...(before ? [{ kind: "context", claim: `${who} ${before}` } satisfies Reason] : []),
  ];
};

/** The matters that need a lawyer from outside. */
const needing = (f: Facts): readonly Matter[] => matters(f).filter((m) => underWay(m) && forCounsel(m).length > 0);

/** The law firm to find for a matter, when none is on record and so nobody could be chosen. */
const toFind = (f: Facts): readonly Ask[] => needing(f).filter((m) => chosen(f, m).is === "not-asked" && !firms(f, m).length).map((m): Ask => ({
  wants: Supplier, matter: m, on: [LegalMatter, m.id], from: "12.4.5.2",
  about: `A law firm that could act in ${nameOf(m)}, because none is on record. The matter's tasks say what it must know. Record it as a supplier of legal services with its party.`,
}));
/** Asks for a law firm to be found. */
export const findFirm = task.code.compute({
  title: "Ask for a law firm when none is on record",
  act: create(Request),
  reads: [LegalMatter],
  mayRead: [Request, DecisionRecord, Party, People, Supplier],
  compute: (f) => toRaise(f, toFind(f)),
});

/** The choice of a lawyer, once for each matter, as soon as there is a firm to choose. */
const choices = (f: Facts): readonly Question[] => needing(f).filter((m) => firms(f, m).length > 0).map((m): Question => {
  const work = forCounsel(m), parties = firms(f, m), cost = sums(work.map((t) => t.cost)), plan = planned(f), first = nextDay(f, m);
  return {
    ...engageOn(m), class: "legal-or-terms", question: `Which lawyer or law firm, if any, should act for the business in ${nameOf(m)}?`, options: [NONE],
    candidates: parties.map((p): Candidate => ({ id: p, label: partyName(f, p), why: about(f, p).map((r) => r.claim).join(". "), proposed_by: DRAFTED_BY })),
    reasons: [
      { kind: "context", claim: `The matter gives ${count(work.length, "task")} to outside counsel. Read it for what they are`, citations: [{ ref: fileOf(LegalMatter, m.id) }] },
      { kind: "context", claim: cost.length ? `The matter puts the cost of that work at ${amounts(cost)}${work.some((t) => !t.cost) ? ", with some of it not estimated" : ""}` : "Nobody has said what that work may cost" },
      { kind: "context", claim: plan ? plan.said : "No budget plans anything for legal work", ...(plan ? { citations: [{ ref: fileOf(Budget, plan.id) }] } : {}) },
      ...parties.flatMap((p) => about(f, p)),
    ],
    ...(first ? { due: `${first}T00:00:00Z` } : {}),
    note: `Answer with the party id of a firm on record, or ${NONE}. To change your mind later, answer this decision again.`,
  };
});
const choiceReads = [DecisionRecord, Party, People, Supplier, Contract, Budget, MatterBudget, CounselWork, Invoice, AuthorityNotice, Obligation] as const;
/** Lays the choice of a lawyer before a person. */
export const proposeCounsel = task.code.compute({
  title: "Ask a person whether to engage a lawyer, and which",
  act: create(DecisionRecord, "id", NAMED),
  reads: [LegalMatter],
  mayRead: choiceReads,
  compute: (f) => toPut(f, choices(f)),
});
/** Keeps the choice true while it waits, so that a firm added later can be chosen and one that fell away cannot. */
export const updateChoice = task.code.compute({
  title: "Bring the open choice of a lawyer up to date",
  act: modify(DecisionRecord, KEPT_TRUE, NAMED),
  reads: [LegalMatter],
  mayRead: choiceReads,
  compute: (f) => toReword(f, choices(f)),
});

/** The agreement each engagement needs, when none is in force. */
const agreements = (f: Facts): readonly Ask[] => matters(f).filter(underWay).flatMap((m): readonly Ask[] => {
  const c = chosen(f, m);
  if (c.is !== "party" || contractWith(f, m, c.party)) return [];
  return [{ wants: Contract, matter: m, on: [Party, c.party], from: "12.4.5.2", about: `An agreement with ${partyName(f, c.party)} (party ${c.party}) to act in ${nameOf(m)}: what they will do, how the fee is worked out, who at the business they answer to, and how each side can leave.` }];
});
/** Asks for the agreement with a chosen firm. */
export const askAgreement = task.code.compute({
  title: "Ask for the agreement with the chosen lawyer",
  act: create(Request),
  reads: [LegalMatter],
  mayRead: [DecisionRecord, Request, Supplier, Contract, Party, People],
  compute: (f) => toRaise(f, agreements(f)),
});
/** Corrects a request nobody answered yet. */
export const correctAgreement = task.code.compute({
  title: "Correct what was asked for and is not answered yet",
  act: modifyRaised(Request, ["about"]),
  reads: [LegalMatter],
  mayRead: [DecisionRecord, Request, Supplier, Contract, Party, People],
  compute: (f) => matters(f).flatMap((m) => toCorrect(f, "12.4.5.2", m, [...toFind(f), ...agreements(f)])),
});

/** The activity's exit check: engaging a lawyer is a person's decision, and what the engagement still lacks is named. */
export const engaged: Check = {
  says: "every matter that needs a lawyer has a person's decision, and each engagement has its agreement or a request for one",
  reads: [LegalMatter, Request, InterestDeclaration, ...choiceReads].map(placeOf),
  check: (f) => {
    const ms = needing(f), late = [...unput(f, choices(f)), ...owed(f, "12.4.5.2", matters(f), [...toFind(f), ...agreements(f)])];
    if (late.length) return { ok: false, why: `${named(late)} ${late.length === 1 ? "is" : "are"} not asked as the records stand` };
    const left = matters(f).flatMap((m) => [
      ...overtaken(f, "12.4.5.2", m, [...toFind(f), ...agreements(f)]).filter((id) => wantIn(id)?.wants === Contract.id && !(chosen(f, m).is === "party" && id.includes((chosen(f, m) as { readonly party: string }).party))).map((id) => `${id} was approved for a firm that no longer acts, so tell its owner to stop`),
      ...idle(f, "engage-counsel-for-", fileOf(LegalMatter, m.id), choices(f)).map((id) => `${id} is not needed any more, so withdraw it`),
    ]);
    const lowers = ms.flatMap((m) => {
      const c = chosen(f, m);
      switch (c.is) {
        case "not-asked": return [`no law firm is on record for ${nameOf(m)}, so nobody can be chosen yet`];
        case "withdrawn": return [`${engageId(m)} was withdrawn, and the matter still gives work to a lawyer, so reopen it to choose one or ${NONE}`];
        case "waiting": return [`${engageId(m)} waits for a person to decide`];
        case "unclear": return [`the answer to ${engageId(m)} cannot be used, because ${c.why}. Answer it again`];
        case "party": {
          const a = contractWith(f, m, c.party);
          return [...beforeStart(f, m, c.party), ...(a && !a.starts && !a.ends ? [`${a.id} gives no start or end, so check that it covers ${nameOf(m)}`] : [])];
        }
        default: return [];
      }
    }).concat(left);
    const acts = ms.flatMap((m) => { const c = chosen(f, m); return c.is === "party" ? [`${partyName(f, c.party)} is chosen for ${nameOf(m)}`] : c.is === "none" ? [`no lawyer from outside acts in ${nameOf(m)}`] : []; });
    return { ok: true, why: acts.length ? named(acts) : ms.length ? "no lawyer is chosen yet" : "no matter needs a lawyer from outside", ...(lowers.length ? { lowers: lowers.join("; ") } : {}) };
  },
};
