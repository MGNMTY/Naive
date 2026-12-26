// 3.3.6.5 "Monitor effectiveness of personalized offers and adjust offers accordingly": the question whether to keep each
// offer, and the request to mend one. Code picks the offers in force and the orders that used them, and holds every reason
// against the records that are there. A worker says which exchanges, cases and testers' answers speak of the offer, and what
// they say. Everything here is pure, and the program (../program.ts) names it.
//
// The request is raised from the cases and answers the question's own reasons give against the offer, so code can say what
// it rests on. A case that first comes in after the question was answered is therefore taken up by the next month's
// question, and by the request that goes with it.
import type { Brief, Facts, Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { AGENT, citedIn, citing, isUnanswered, wrongReasons } from "../../../reasons-and-choices.ts";
import { eachMonthUnder, isUnder, isWaiting, nextId, under } from "../../../records-under-one-name.ts";
import { all, refusedIn } from "../../../what-a-run-reads.ts";
import { madeUpNumber } from "../../../what-a-text-says.ts";

type Rule = NonNullable<PriceList["offer_rules"]>[number];
type Offer = { readonly list: PriceList; readonly rule: Rule };
const OPTIONS = ["Keep it", "Change it", "Drop it"];
/** The offers in force today: the rules of each approved list, within the days the list and the rule name. */
export const offers = (f: Facts): readonly Offer[] => all(f, PriceList).filter((l) => l.status === "approved").flatMap((list) => (list.offer_rules ?? []).flatMap((rule) => {
  const from = [list.valid_from, rule.valid_from], to = [list.valid_to, rule.valid_to];
  return from.every((d) => d === undefined || d <= f.today) && to.every((d) => d === undefined || d >= f.today) ? [{ list, rule }] : [];
}));
const listRef = (o: Offer): string => `price-list/${o.list.id}`;

/** What is on record that may speak of an offer. An order counts when it was placed and names the rule, and nothing from before the offer began can be about it. */
const evidence = (f: Facts, { list, rule }: Offer) => {
  const from = [list.valid_from ?? "", rule.valid_from ?? ""].toSorted().at(-1) ?? "", since = (day: string): boolean => day.slice(0, 10) >= from;
  return {
    orders: all(f, SalesOrder).filter((o) => o.status !== "void" && o.status !== "draft" && since(o.issue_date)).flatMap((o) => {
      const adjustments = (o.adjustments ?? []).filter((a) => a.offer_rule === rule.id && (a.price_list === undefined || a.price_list === list.id));
      return adjustments.length ? [{ ref: `sales-order/${o.id}`, issue_date: o.issue_date, adjustments }] : [];
    }),
    exchanges: all(f, Interaction).filter((i) => i.outcome?.trim() && since(i.happened_at)).map((i) => ({ ref: `interaction/${i.id}`, kind: i.kind, about: i.about, outcome: i.outcome })),
    cases: all(f, SupportCase).filter((c) => since(c.opened)).map((c) => ({ ref: `support-case/${c.id}`, kind: c.kind, summary: c.summary })),
    testers: all(f, ValidationFeedback).filter((v) => since(v.at)).map((v) => ({ ref: `validation-feedback/${v.id}`, answers: v.answers })),
  };
};
const shownFor = (f: Facts, o: Offer) => ({ today: f.today, offer: { ref: listRef(o), ...o.rule, gives: o.list.discounts?.find((d) => d.id === o.rule.discount) ?? null }, ...evidence(f, o) });
const refsIn = (f: Facts, o: Offer): readonly string[] => { const e = evidence(f, o); return [listRef(o), ...[...e.orders, ...e.exchanges, ...e.cases, ...e.testers].map((x) => x.ref)]; };

const reviewName = ({ list, rule }: Offer): string => `offer-review-${list.id}-${rule.id}`;
/** The questions put about one offer, one for each month. */
const reviewsOf = (f: Facts, o: Offer): readonly DecisionRecord[] => eachMonthUnder(all(f, DecisionRecord), reviewName(o));
const idThisMonth = (f: Facts, o: Offer): string => `${reviewName(o)}-${f.today.slice(0, 7)}`;
/** The question that stands about an offer: the one nobody has answered, else this month's. */
const standing = (f: Facts, o: Offer): DecisionRecord | undefined => { const put = reviewsOf(f, o); return put.findLast(isUnanswered) ?? put.find((d) => d.id === idThisMonth(f, o)); };

const reviewBrief = (f: Facts, o: Offer, id: string, now?: DecisionRecord): Brief => ({
  about: id, inputs: { ...shownFor(f, o), ...(now?.reasons ? { reasons_now: now.reasons } : {}) },
  fixed: { id, question: `Should the offer ${o.rule.id} be kept, changed or dropped?`, status: now?.status ?? "open", options: OPTIONS },
});
/** Each question nobody has answered, for its reasons to be drawn up again. */
export const toWeighAgain = (f: Facts): readonly Brief[] => offers(f).flatMap((o) => { const d = standing(f, o); return d && isUnanswered(d) ? [reviewBrief(f, o, d.id, d)] : []; });
/** Each offer nobody is asked about this month. */
export const toReview = (f: Facts): readonly Brief[] => offers(f).filter((o) => !standing(f, o)).map((o) => reviewBrief(f, o, idThisMonth(f, o)));
const offerOf = (f: Facts, id: string): Offer | undefined => offers(f).find((o) => reviewsOf(f, o).some((d) => d.id === id) || id === idThisMonth(f, o));

/** What is wrong with the reasons of one question, or null: they rest on what is there, and always say who the offer is for and whether an order used it. */
export const wrongReview = (draft: Rec, f: Facts): string | null => {
  const o = offerOf(f, draft.id), reasons = (draft.value as DecisionRecord).reasons ?? [];
  if (!o) return `${draft.id} is about no offer in force`;
  const wrong = wrongReasons(reasons, refsIn(f, o), shownFor(f, o)), orders = evidence(f, o).orders.map((x) => x.ref);
  if (wrong !== null) return wrong;
  if (!citing(reasons, listRef(o)).some((r) => r.kind === "context")) return `no reason of kind context says who the offer is for, resting on ${listRef(o)}`;
  if (orders.length) return citedIn(reasons).some((ref) => orders.includes(ref)) ? null : "orders used the offer, and no reason names one";
  return citing(reasons, listRef(o)).some((r) => r.kind === "against") ? null : `no order on record used the offer, and no reason against it says so, resting on ${listRef(o)}`;
};

/** Each answered question that still stands, for the worker to say whether a record that came since speaks against the answer. */
export const toQuestionAnswer = (f: Facts): readonly Brief[] => offers(f).flatMap((o) => {
  const d = standing(f, o);
  return d?.status === "decided" ? [{ about: d.id, inputs: { ...shownFor(f, o), answer: d.answer ?? null, answered: d.decided_at ?? null, reasons_then: d.reasons ?? [], waiting_answer: d.proposed?.answer ?? null, options: OPTIONS }, fixed: { id: d.id } }] : [];
});
/** What is wrong with an answer put beside the one a person gave, or null. */
export const wrongProposal = (draft: Rec): string | null => {
  const d = draft.value as DecisionRecord, to = d.proposed?.answer;
  if (to === undefined || !OPTIONS.includes(to)) return `the proposed answer is one of ${OPTIONS.join(", ")}`;
  return to === d.answer ? "the proposed answer is the one the person gave already, so leave the record out" : null;
};
export const proposal = (draft: Rec): Rec => ({ id: draft.id, value: { ...draft.value, proposed: { answer: (draft.value as DecisionRecord).proposed?.answer, options: OPTIONS, drafted_by: AGENT } } });

/** The cases and testers' answers the standing question holds against the offer. A request is raised from these and from nothing else. */
const faults = (f: Facts, o: Offer): readonly string[] => {
  const against = citedIn((standing(f, o)?.reasons ?? []).filter((r) => r.kind === "against")), e = evidence(f, o);
  return [...e.cases, ...e.testers].map((x) => x.ref).filter((ref) => against.includes(ref));
};
const KINDS = ["bug", "requirement"] as const;
type Kind = (typeof KINDS)[number];
const baseId = ({ list, rule }: Offer, kind: Kind): string => `wants-${kind}-${list.id}-${rule.id}`;
const raisedFor = (f: Facts, o: Offer, kind: Kind): readonly Request[] => under(all(f, Request), baseId(o, kind));
/** The one of those that nobody has answered yet. */
const waitingFor = (f: Facts, o: Offer, kind: Kind): Request | undefined => raisedFor(f, o, kind).find(isWaiting);
/** What the request of one kind rests on: the list and each fault, less those only the request of the other kind was raised from. */
const basisOf = (f: Facts, o: Offer, kind: Kind): readonly string[] => {
  const mine = waitingFor(f, o, kind)?.basis ?? [], theirs = KINDS.flatMap((k) => (k === kind ? [] : waitingFor(f, o, k)?.basis ?? []));
  return [listRef(o), ...faults(f, o).filter((ref) => mine.includes(ref) || !theirs.includes(ref))];
};
const faultsShown = (f: Facts, o: Offer, refs: readonly string[]) => { const e = evidence(f, o); return { offer: { ref: listRef(o), ...o.rule }, cases: e.cases.filter((c) => refs.includes(c.ref)), testers: e.testers.filter((t) => refs.includes(t.ref)) }; };
/** Each request nobody has answered whose offer still has a fault, to be written again from the faults there are. */
export const toMendAgain = (f: Facts): readonly Brief[] => offers(f).flatMap((o) => KINDS.flatMap((kind) => {
  const open = waitingFor(f, o, kind), basis = basisOf(f, o, kind);
  return open && basis.length > 1 ? [{ about: open.id, inputs: { wants: kind, ...faultsShown(f, o, basis), request_now: open.about ?? null }, fixed: { id: open.id, wants: kind, basis } }] : [];
}));
/** Each offer with a fault that may need a request of a kind that nobody was asked for, or that was answered already. */
export const toMend = (f: Facts): readonly Brief[] => offers(f).flatMap((o) => {
  const free = KINDS.filter((k) => !waitingFor(f, o, k)), refs = faults(f, o);
  if (!refs.length || !free.length) return [];
  return [{
    inputs: { ...faultsShown(f, o, refs), ids: Object.fromEntries(KINDS.map((k) => [k, baseId(o, k)])), asked_already: KINDS.flatMap((k) => raisedFor(f, o, k).map((r) => ({ wants: k, about: r.about ?? null, status: r.status ?? "requested" }))) },
    fixed: { from: "3.3.6.5", status: "requested", raised: f.today, basis: [listRef(o), ...refs] },
  }];
});
const mended = (f: Facts, draft: Rec): { readonly o: Offer; readonly kind: Kind } | undefined => offers(f).flatMap((o) => KINDS.map((kind) => ({ o, kind }))).find(({ o, kind }) => isUnder(draft.id, baseId(o, kind)));
/** The id a request of one kind has now: the one that waits, or the next. */
const idFor = (f: Facts, o: Offer, kind: Kind): string | null => waitingFor(f, o, kind)?.id ?? nextId(raisedFor(f, o, kind), baseId(o, kind), f.today);
/** What is wrong with one drafted request, or null. */
export const wrongMend = (draft: Rec, f: Facts): string | null => {
  const to = mended(f, draft), { wants, about } = draft.value as Request;
  if (!to || wants !== to.kind) return `${draft.id} is not the id you were given for a request that wants a ${wants}`;
  if (idFor(f, to.o, to.kind) === null) return `one that wants a ${wants} was raised today and answered already, so leave it out`;
  const said = raisedFor(f, to.o, to.kind).find((r) => r.id !== draft.id && r.status !== "requested" && r.about?.trim() === about?.trim());
  if (said) return `${said.id} asked for that already and was answered, so leave it out`;
  return about?.trim() ? madeUpNumber(about, faultsShown(f, to.o, faults(f, to.o))) : "it does not say what is broken or missing";
};
/** The request under the id code gives it: its own, or with today's day when one like it was answered before. One of its kind that still waits is left to the task that writes it again. */
export const raisedUnder = (draft: Rec, f: Facts): Rec => {
  const to = mended(f, draft);
  if (!to) return draft;
  const id = idFor(f, to.o, to.kind);
  return id === null ? draft : { id, value: { ...draft.value, id, basis: basisOf(f, to.o, to.kind) } };
};

/** What is still wrong once the tasks have run: an offer nobody is asked about, reasons that rest on what is not there, or a request that does not name what it rests on. */
export const reviewWrong = (...tasks: readonly string[]) => (f: Facts): readonly string[] => [
  ...refusedIn(f, ...tasks),
  ...offers(f).flatMap((o) => {
    const d = standing(f, o);
    if (!d) return [`nobody is asked whether to keep ${o.rule.id}`];
    const wrong = isUnanswered(d) ? wrongReview({ id: d.id, value: d }, f) : null;
    const stale = KINDS.flatMap((k) => { const open = waitingFor(f, o, k), basis = basisOf(f, o, k); return open && basis.length > 1 && JSON.stringify(open.basis) !== JSON.stringify(basis) ? [`${open.id} does not name what it now rests on`] : []; });
    return [...(wrong === null ? [] : [`${d.id}: ${wrong}`]), ...stale];
  }),
];
