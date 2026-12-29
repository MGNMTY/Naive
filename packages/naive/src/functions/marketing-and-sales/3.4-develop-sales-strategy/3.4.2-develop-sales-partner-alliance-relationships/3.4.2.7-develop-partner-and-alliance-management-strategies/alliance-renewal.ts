// 3.4.2.7: which partnerships come up for renewal, the last day to choose, what the choice rests on, and what is offered
// beside a choice already made once the plan it rested on has changed.
import type { Facts } from "../../../../../engine/program/program.ts";
import { addDays } from "../../../../../platform/clock.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import type { Risk } from "../../../../../records/types/risk.record.ts";
import { citing } from "../../../reasons-and-choices.ts";
import { all, fileOf } from "../../../what-a-run-reads.ts";
import { names, says } from "../../../what-a-text-says.ts";
import { added, chosen, isFree, withChoiceBeside } from "../../a-choice-beside-an-answer.ts";
import { citedWrongly, firstOf } from "../../what-is-wrong-with-a-draft.ts";
import { isSalesPartner, openRisksOn, riskFile, risksUnsaid } from "../sales-partners.ts";

export const RENEWAL = "alliance-renewal-";
/** The four choices, each with the word its id begins with. */
const CHOICES = { "Keep it as it is": "keep", "Widen it": "widen", "Narrow it": "narrow", "Leave it": "leave" } as const;
export const OPTIONS: string[] = Object.keys(CHOICES);
/** The words a reason uses for how a contract ends, and for one that is not there. */
export const ENDS = "does not renew by itself", DAYS_UNKNOWN = "is not known", NOTHING_SIGNED = "No contract in force";

/** A partnership in use with a renewal date still to come. */
export type Renewal = { readonly partner: Partner; readonly on: string; readonly id: string; readonly now: DecisionRecord | undefined };
export const renewals = (f: Facts): readonly Renewal[] => all(f, Partner).flatMap((partner) => {
  if (partner.status !== "active" || !isSalesPartner(partner)) return [];
  const on = partner.renews_on;
  if (on === undefined || on <= f.today) return [];
  const id = `${RENEWAL}${partner.id}-${on}`;
  return [{ partner, on, id, now: all(f, DecisionRecord).find((d) => d.id === id) }];
});
export const renewalQuestion = (r: Renewal): string => `What should happen to the partnership with ${r.partner.party} when it comes up for renewal on ${r.on}?`;

/** The signed contracts on selling with this partner that are not void. */
const inForce = (f: Facts, r: Renewal): readonly Contract[] =>
  all(f, Contract).filter((c) => c.counterparty === r.partner.party && (c.contract_type === "partnership" || c.contract_type === "reseller") && (c.status === "issued" || c.status === "disputed"));
/** How many days before the renewal date one contract asks for a choice, or null when that is not known. One that does not renew by itself asks for none. */
const noticeOf = (c: Contract): number | null => c.renewal === "none" || c.renewal === "on-notice" ? 0 : c.notice_days ?? null;
/** The last moment to choose: the earliest any contract in force asks for. Undefined when one of them does not say. */
export const dueOf = (f: Facts, r: Renewal): string | undefined => {
  const notices = inForce(f, r).map(noticeOf), known = notices.filter((n) => n !== null);
  return known.length < notices.length ? undefined : `${addDays(r.on, -Math.max(0, ...known))}T00:00:00Z`;
};

/** All the worker is shown for one renewal. */
export const renewalInputs = (f: Facts, r: Renewal): Readonly<Record<string, unknown>> => ({
  partner: { cite: fileOf(Partner, r.partner.id), party: r.partner.party, purpose: r.partner.purpose ?? null, holds_the_partnership: r.partner.owner ?? null },
  contracts: inForce(f, r).map((c) => ({ cite: fileOf(Contract, c.id), renewal: c.renewal ?? null, notice_days: c.notice_days ?? null, say: noticeOf(c) === null ? `the last day to choose ${DAYS_UNKNOWN}` : c.renewal === "automatic" || c.renewal === undefined ? `${noticeOf(c)} days of notice` : ENDS })),
  risks: openRisksOn(f, [r.partner]).map((x) => ({ cite: riskFile(x), title: x.title, treatment_plan: x.treatment_plan ?? null, related: x.related })),
});

/** What is wrong with what the reasons say of one contract. */
const contractUnsaid = (d: DecisionRecord, c: Contract, owner: string | undefined): string | null => {
  const file = fileOf(Contract, c.id), claims = citing(d.reasons, file).map((x) => x.claim).join(" "), days = noticeOf(c), itself = c.renewal !== "none" && c.renewal !== "on-notice";
  if (!claims) return null;
  return !itself ? (says(claims, ENDS) ? null : `the reason that cites ${file} does not say that it ${ENDS}`)
    : says(claims, ENDS) ? `the reason that cites ${file} says that it ${ENDS}, and it may`
    : days === null ? firstOf([!says(claims, DAYS_UNKNOWN) && `the reason that cites ${file} does not say that the last day to choose ${DAYS_UNKNOWN}`, owner !== undefined && !names(claims, owner) && `the reason that cites ${file} does not name ${owner}, who is asked for the days of notice`])
    : says(claims, DAYS_UNKNOWN) || !names(claims, days) ? `the reason that cites ${file} does not say its ${days} days of notice` : null;
};
/** What is wrong with the reasons of one renewal, by the records as they are now, or null. */
export const renewalProblem = (d: DecisionRecord, f: Facts, r: Renewal): string | null => {
  const contracts = inForce(f, r), risks = openRisksOn(f, [r.partner]), file = fileOf(Partner, r.partner.id), unsigned = (d.reasons ?? []).some((x) => says(x.claim, NOTHING_SIGNED));
  return firstOf([
    citedWrongly(d, [...(r.partner.purpose ? [file] : []), ...contracts.map((c) => fileOf(Contract, c.id)), ...risks.map(riskFile)], (x) => !contracts.length && says(x.claim, NOTHING_SIGNED)),
    citing(d.reasons, file).length > 0 && !citing(d.reasons, file).some((x) => says(x.claim, r.partner.purpose)) && `the reason that cites ${file} does not say what the partnership is for, "${r.partner.purpose}"`,
    contracts.length === 0 && !unsigned && "no reason says that no contract in force is on record",
    contracts.length > 0 && unsigned && "a reason says that no contract in force is on record, and one is",
    ...contracts.map((c) => contractUnsaid(d, c, r.partner.owner)),
    risksUnsaid(d, risks),
  ]);
};
/** Whether the open question is out of date: its last day or its reasons. */
export const renewalMoved = (f: Facts, r: Renewal): boolean => r.now?.status === "open" && (r.now.due !== dueOf(f, r) || renewalProblem(r.now, f, r) !== null);

/** The id of the choice in force with a new plan: which choice, that it has one, and the day. */
const newPlanId = (f: Facts, d: DecisionRecord): string => `${Object.entries(CHOICES).find(([o]) => o === inForceChoice(d))?.[1] ?? "same-choice"}-with-new-plan-${f.today}`;
/** The risks a choice rested on whose plan is now another one that no choice on the question names. A choice somebody turned down is not offered again. */
export const changedPlans = (f: Facts, r: Renewal): readonly Risk[] => {
  const d = r.now;
  if (d?.status !== "decided" || !isFree(d, newPlanId(f, d))) return [];
  const offered = (d.candidates ?? []).map((c) => `${c.label} ${c.why ?? ""}`).join(" ");
  return openRisksOn(f, [r.partner]).filter((x) => { const claims = citing(d.reasons, riskFile(x)).map((c) => c.claim).join(" "); return claims !== "" && !!x.treatment_plan && !says(claims, x.treatment_plan) && !says(offered, x.treatment_plan); });
};
/** The choice in force in its own words, without the plan a candidate added to it. */
const inForceChoice = (d: DecisionRecord): string => OPTIONS.find((o) => says(chosen(d)?.label ?? d.answer ?? "", o)) ?? chosen(d)?.label ?? d.answer ?? "";
export const newPlanInputs = (f: Facts, r: Renewal): Readonly<Record<string, unknown>> => ({
  chosen: r.now ? inForceChoice(r.now) : null, reasons_then: r.now?.reasons ?? [], proposed_by: "agent",
  risks_with_a_new_plan: changedPlans(f, r).map((x) => ({ title: x.title, treatment_plan: x.treatment_plan, related: x.related })),
});
/** What is wrong with the choice a draft adds beside the one a person made, or null. */
export const newPlanProblem = (d: DecisionRecord, f: Facts, r: Renewal): string | null => {
  if (!r.now) return "there is no question to add a choice to";
  const c = added(d, r.now);
  if (!c) return "add one choice and no more";
  return firstOf([!c.label.trim().toLowerCase().startsWith(inForceChoice(r.now).toLowerCase()) && `the added choice does not begin with the one in force, "${inForceChoice(r.now)}"`, !c.why && "the added choice does not say why", ...changedPlans(f, r).map((x) => !says(c.label, x.treatment_plan) && `the added choice does not name the new plan, "${x.treatment_plan}"`)]);
};
/** The settled question with that choice on it. */
export const withNewPlan = (d: DecisionRecord, f: Facts, r: Renewal): DecisionRecord => {
  const c = r.now && added(d, r.now);
  if (!r.now || !c) return d;
  return { ...r.now, ...withChoiceBeside(r.now, c, newPlanId(f, r.now), changedPlans(f, r).map(riskFile)) };
};
