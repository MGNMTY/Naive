// 3.2.3.2 "Establish guidelines for applying pricing and discounting": the sets of rules a person chooses from. A worker
// writes them. Code gives the question and the time, puts the question off until 3.2.3.4 opens it, and sends back a set
// whose own discount would break its own margin at a tested price.
//
// Each set says the lowest margin, the way each kind of offering is priced and the deepest discount in fixed words, and why
// says the costs it rests on. That is how code tells which rules no longer hold when a cost, a buyer or a kind changes.
import { create, modify, placeOf } from "../../../../../engine/program/acts.ts";
import { ofOwn, task, type Check, type Facts, type Guard, type Rec } from "../../../../../engine/program/program.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { besideTheirs, drawnUp, isTheirs, ours, type Candidate } from "../../../reasons-and-choices.ts";
import { all, thisMoment } from "../../../what-a-run-reads.ts";
import { says } from "../../../what-a-text-says.ts";
import { proposeBeside } from "../../one-open-question.ts";
import { costedPoints, discountOf, isBeingDrawnUp, keeps, marginOf, mine, names, STRATEGY, strategyOf } from "../pricing-question.ts";

const streams = (f: Facts): readonly string[] => (all(f, BusinessModel)[0]?.revenue_streams ?? []).map((s) => s.name);
/** The groups that price matters much to. */
const sensitive = (f: Facts): readonly Segment[] => all(f, Segment).filter((s) => s.status === "active" && s.profile?.price_sensitivity === "high");

const WAYS = ["from its cost", "from what buyers will pay", "from what rivals ask", "from its stage of life"] as const;
const waysIn = (label: string): number => WAYS.reduce((n, w) => n + label.toLowerCase().split(w).length - 1, 0);

/** What is wrong with one set of rules as the records are now, or null. */
const unfit = (c: Candidate, f: Facts): string | null => {
  const text = `${c.label} ${c.why ?? ""}`, points = costedPoints(f), kinds = streams(f), groups = sensitive(f), margin = marginOf(c), discount = discountOf(c);
  if (margin === undefined) return `${c.id} does not say "a margin of at least" how many percent every price keeps`;
  const nameless = kinds.find((k) => !says(c.label, k));
  if (nameless !== undefined) return `${c.id} does not say how ${nameless} is priced`;
  if (waysIn(c.label) !== kinds.length) return `${c.id} says ${waysIn(c.label)} times how something is priced, and the business sells ${kinds.length} kinds of offering: say it once for each, as ${WAYS.join(", ")}`;
  if (discount === undefined) return `${c.id} does not say that no discount "goes over" how many percent, or that no discount "is given"`;
  if (!points.length && discount > 0) return `${c.id} allows a discount, and no cost is known to hold it to`;
  for (const p of points) {
    if (!says(text, p.cost) || !says(text, p.amount)) return `${c.id} does not say that ${p.name} costs ${p.cost} ${p.currency} and was tested at ${p.amount}`;
    if (discount > 0 && !keeps(p.amount * (1 - discount), p.cost, margin)) return `${c.id} allows ${Math.round(discount * 100)} percent off, and ${p.name} at ${p.amount} with a cost of ${p.cost} would then keep less than the margin it asks for`;
  }
  for (const e of c.evidence ?? []) {
    const group = groups.find((s) => s.id === e);
    if (!(e === BusinessModel.id && kinds.length) && !(e === ValidationPricing.id && points.length) && !(group && points.length)) return `${c.id} rests on ${e}, which speaks for no rule now`;
    if (group && !says(text, group.name)) return `${c.id} rests on ${e} and does not name ${group.name}`;
  }
  return null;
};
/** The looser set that is owed, or null: price matters much to a group, a cost is known, and none of these sets rests on such a group. */
const noLooser = (sets: readonly Candidate[], f: Facts): string | null => {
  const groups = sensitive(f);
  return costedPoints(f).length && groups.length && !sets.some((c) => groups.some((s) => (c.evidence ?? []).includes(s.id))) ? `price matters much to ${groups[0]!.name}, and no set is offered for its first orders` : null;
};
/** What is wrong with the sets on offer together, or null. */
const wrongWith = (sets: readonly Candidate[], f: Facts): string | null => {
  const costed = costedPoints(f).length > 0, owed = noLooser(sets, f);
  if (!sets.length) return "there is no set of rules";
  if (new Set(sets.map((c) => c.id)).size < sets.length) return "two sets have one id";
  if (!costed && sets.length > 1) return "with no cost on record there is one set of rules, and it gives no discount";
  // One set may leave a number to another, so each number is looked for in what all of them say.
  const together = sets.map((c) => c.why ?? "").join(" ");
  if (owed !== null) return owed;
  return sets.map((c) => unfit({ ...c, why: `${c.why ?? ""} ${together}` }, f)).find((x) => x !== null) ?? null;
};

const staleRules = (f: Facts): string | null => { const d = strategyOf(f); return !d ? "no rules are drawn up yet" : isBeingDrawnUp(d) ? wrongWith(ours(d), f) : null; };
/** What no longer holds of the rules a person chose, while nothing waits beside them. A set a person wrote is theirs to weigh. */
const staleAnswer = (f: Facts): string | null => {
  const d = strategyOf(f), chosen = d?.status === "decided" && !d.proposed ? d.candidates?.find((c) => c.id === d.answer) : undefined;
  // A looser set a person took off the table is there too, so it is not offered a second time.
  return chosen && !isTheirs(chosen) ? unfitAlone(chosen, d!, f) ?? noLooser(d!.candidates ?? [], f) : null;
};
/** One set by itself: the numbers it leaves out were in the sets it was offered with. */
const unfitAlone = (c: Candidate, d: DecisionRecord, f: Facts): string | null => unfit({ ...c, why: [c, ...ours(d).filter((x) => x.created === c.created && x.id !== c.id)].map((x) => x.why ?? "").join(" ") }, f);

export const anyRecord: Guard = {
  says: "rules can be drawn up from whatever is known: how the business is paid, whom it sells to and what a sale costs",
  reads: [BusinessModel, Segment, ValidationPricing].map(placeOf),
  holds: () => true,
};
export const rulesDrawnUp: Check = ofOwn("3.2.3", {
  says: "there is a set of rules to choose from, and what is on offer keeps to the records as they are",
  reads: [DecisionRecord, BusinessModel, Segment, ValidationPricing].map(placeOf),
  check: (f) => {
    const why = staleRules(f) ?? (staleAnswer(f) !== null && f.undrafted?.has("3.2.3.2.N3") ? `nothing waits beside the answer yet: ${staleAnswer(f)}` : null);
    return why === null ? { ok: true, why: "the rules on offer keep to the records as they are" } : { ok: false, why };
  },
}, mine);

const RULES = `Each set is whole by itself. label says it as a person would follow it, in this order: what every price has to cover, with the words "a margin of at least N percent"; for every one of the kinds shown, by its name, one way it is priced, in exactly one of these wordings and once for each kind: ${WAYS.join("; ")}; and then "No discount goes over N percent" or "No discount is given". Say nothing of kinds when none are shown. why says what the set rests on: for every price shown, what the thing costs and what it was tested at, in the numbers shown. A set holds to its own margin even after its own deepest discount, at every price shown. When none_costed is true there is one set, it gives no discount until costs are known, and why says so. When groups are shown and prices are costed, offer a second, looser set that wins first orders from them, and let its why name the group. evidence holds the ids of the records the set rests on, out of ${BusinessModel.id}, ${ValidationPricing.id} and the ids of the groups shown. Give each set a short id, and proposed_by with kind agent.`;
export const prompts = {
  draw: { id: "drawUpPricingRules", text: `Draw up in candidates the sets of rules that every price and every discount of this business could follow, for a person to choose one. ${RULES}` },
  again: { id: "redrawPricingRules", text: `Nobody has chosen among these sets of rules yet, and a record behind them changed: no_longer_holds says what no longer holds. Draw them up again in candidates from what is shown. now holds them as they are. Keep the id of every set that stays, and keep word for word what still holds. ${RULES}` },
  propose: { id: "proposePricingRules", text: `A person chose a set of rules, and a record behind it has changed since: no_longer_holds says what. The choice stays in force. Weigh what would now be the better set. When another set there still holds, name it in proposed. When none does, or when no_longer_holds says that a set is missing, add one to candidates with an id nobody used and name that one. proposed holds the set's id in answer, and drafted_by with kind agent. Do not reword a set that is there. When the choice still holds, answer with an empty array. ${RULES}` },
} as const;

const shown = (f: Facts) => ({
  kinds: (all(f, BusinessModel)[0]?.revenue_streams ?? []).map(({ name, pricing_model }) => ({ name, pricing_model })), prices: costedPoints(f), none_costed: costedPoints(f).length === 0,
  groups: sensitive(f).map((s) => ({ id: s.id, name: s.name, definition: s.definition, price_sensitivity: s.profile?.price_sensitivity })),
});
/** When the rules are drawn up. */
const stamp = () => ({ created: thisMoment() });
const refuse = (r: Rec, f: Facts): string | null => wrongWith(drawnUp(r.value, strategyOf(f)), f);
/** Every set drawn up now says so, whether or not its words changed, because the targets and the case are written for them all. */
const finish = (r: Rec, f: Facts): Rec => {
  const at = stamp();
  return { ...r, value: { ...r.value, candidates: besideTheirs(r.value, strategyOf(f), () => at) } };
};
const reads = [BusinessModel, Segment, ValidationPricing] as const;

export const rulesTasks = {
  "3.2.3.2.N1": task.worker.generate({
    title: "Draw up the rules that every price and discount could follow", act: create(DecisionRecord, "id", names), reads: [], mayRead: reads, fills: ["id", "candidates"], prompt: prompts.draw, refuse, finish,
    each: (f) => strategyOf(f) ? [] : [{ about: STRATEGY, inputs: shown(f), fixed: { question: "Which pricing strategy does the business follow?", decides: { record: "price-list" }, status: "deferred" } }],
  }),
  // Rules drawn up again put an open question off in the same write: its targets were set for the old ones.
  "3.2.3.2.N2": task.worker.generate({
    title: "Draw the rules up again from the records as they are now", act: modify(DecisionRecord, ["candidates", "status"], names), reads: [], mayRead: reads, fills: ["id", "candidates"], prompt: prompts.again, refuse, finish,
    each: (f) => { const d = strategyOf(f), why = staleRules(f); return d && why !== null ? [{ about: STRATEGY, inputs: { ...shown(f), now: ours(d).map(({ id, label, why: because, evidence }) => ({ id, label, why: because, evidence })), no_longer_holds: why }, fixed: { status: "deferred" } }] : []; },
  }),
  "3.2.3.2.N3": proposeBeside({
    names, reads: [], mayRead: reads, prompt: prompts.propose, addsChoices: true, stamp,
    answered: (f) => { const why = staleAnswer(f); return why === null ? [] : [{ stands: strategyOf(f)!, shown: shown(f), no_longer_holds: why }]; },
    unfit: (c, f) => { const d = strategyOf(f); return d ? unfitAlone(c, d, f) ?? noLooser([...(d.candidates ?? []), c], f) : null; },
  }),
};
