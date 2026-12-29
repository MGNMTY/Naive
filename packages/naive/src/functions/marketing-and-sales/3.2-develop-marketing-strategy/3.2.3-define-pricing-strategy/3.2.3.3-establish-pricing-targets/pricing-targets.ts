// 3.2.3.3 "Establish pricing targets": to the one decision on the pricing strategy, the price each product and service
// would aim for under each set of rules, or what is missing where no price can be named. A worker writes the lines. Code
// sends back a line that names a price no record holds, or one that breaks the lowest margin of its set.
//
// The id of a line says what it is about: a set and an item, or the item alone when the target is the same under every set.
// Lines a person answered, and lines of a question a person put off, stay as they are.
import { modify, placeOf } from "../../../../../engine/program/acts.ts";
import { ofOwn, task, type Check, type Facts, type Guard, type Rec } from "../../../../../engine/program/program.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { type Candidate } from "../../../reasons-and-choices.ts";
import { all } from "../../../what-a-run-reads.ts";
import { numbersIn, says } from "../../../what-a-text-says.ts";
import { costedPoints, isBeingDrawnUp, keeps, marginOf, mine, names, setsOf, STRATEGY, strategyOf, type Point } from "../pricing-question.ts";

type Outcome = NonNullable<DecisionRecord["outcomes"]>[number];
/** One thing on offer: what it asks now, when it asks a price, and the tested prices a cost stands behind. */
type Item = { readonly id: string; readonly name: string; readonly price: number | undefined; readonly currency: string | undefined; readonly points: readonly Point[] };

const made = (f: Facts) => all(f, Product).filter((p) => p.status === "building" || p.status === "live");
const priced = (f: Facts) => all(f, ServiceOffer).filter((s) => s.status === "offered" && typeof s.price === "number");
const items = (f: Facts): readonly Item[] => [
  ...made(f).map((p) => ({ id: p.id, name: p.name, price: undefined, currency: undefined, points: costedPoints(f, p.id) })),
  ...priced(f).map((s) => ({ id: s.id, name: s.name, price: s.price ?? undefined, currency: s.currency, points: costedPoints(f, s.id) })),
];
/** Whether anything can get a target. The product is looked at last, because saying how far it is takes less than setting a price. */
const anyItem = (f: Facts): boolean => priced(f).length > 0 || made(f).length > 0;
/** The rivals whose published price somebody dated. */
const rivals = (f: Facts) => all(f, Competitor).flatMap((c) => c.price?.read === undefined ? [] : [{ id: c.id, name: c.name, offering: c.offering, price: { text: c.price.text, read: c.price.read } }]);

/** What is wrong with one line, or null. set is undefined for a line that holds under every set. */
const misfit = (o: Outcome, item: Item, set: Candidate | undefined, sets: readonly Candidate[], f: Facts): string | null => {
  const text = o.projected, evidence = o.evidence ?? [], beside = rivals(f).filter((r) => evidence.includes(r.id)), known = [...rivals(f).map((r) => r.id), item.id, ...(item.points.length ? [ValidationPricing.id] : [])];
  if (!says(text, item.name)) return `${o.id} does not name ${item.name}`;
  if (set && !says(text, set.id)) return `${o.id} does not name the set ${set.id}`;
  const lost = evidence.find((e) => !known.includes(e)), unsaid = beside.find((r) => !says(text, r.price.text));
  if (lost !== undefined) return `${o.id} rests on ${lost}, which says nothing of its price now`;
  if (unsaid) return `${o.id} rests on ${unsaid.id} and does not quote its price, "${unsaid.price.text}"`;
  const said = numbersIn(text, [item.name, ...sets.flatMap((s) => [s.id, s.label]), ...beside.flatMap((r) => [r.price.text, r.name])]), held = [...(item.price === undefined ? [] : [item.price]), ...item.points.flatMap((p) => [p.amount, p.cost])];
  const nowhere = said.find((n) => !held.includes(n));
  if (nowhere !== undefined) return `${o.id} says ${nowhere}, and no record holds that of ${item.name}`;
  if (item.points.length) {
    const under = set ? [set] : sets, fits = item.points.filter((p) => under.every((s) => keeps(p.amount, p.cost, marginOf(s) ?? 0)));
    const breaks = item.points.find((p) => !fits.includes(p) && said.includes(p.amount) && !item.points.some((q) => q.cost === p.amount || (fits.includes(q) && q.amount === p.amount)));
    if (breaks) return `${o.id} aims for ${breaks.amount}, which keeps too little over a cost of ${breaks.cost}`;
    if (fits.length && !fits.some((p) => said.includes(p.amount))) return `${o.id} aims for none of the tested prices that keep to the rules: ${fits.map((p) => p.amount).join(", ")}`;
    if (!evidence.includes(ValidationPricing.id)) return `${o.id} does not rest on ${ValidationPricing.id}, which holds what it says`;
  } else if (item.price !== undefined && (!said.includes(item.price) || !evidence.includes(item.id))) return `${o.id} does not say that ${item.name} asks ${item.price} now`;
  return null;
};
/** What is wrong with all the lines together, or null. */
const wrongWith = (lines: readonly Outcome[], sets: readonly Candidate[], f: Facts): string | null => {
  const due = items(f), left = new Set(lines.map((o) => o.id));
  if (left.size < lines.length) return "two lines have one id";
  for (const item of due) {
    const alone = lines.find((o) => o.id === item.id), each = sets.map((s) => ({ s, o: lines.find((o) => o.id === `${s.id}-${item.id}`) })), without = each.find((x) => !x.o);
    if (!alone && without) return `there is no line for ${item.name} under ${without.s.id}`;
    const wrong = alone ? misfit(alone, item, undefined, sets, f) : each.map((x) => misfit(x.o!, item, x.s, sets, f)).find((x) => x !== null) ?? null;
    if (wrong !== null) return wrong;
    for (const id of alone ? [item.id] : each.map((x) => x.o!.id)) left.delete(id);
  }
  return left.size ? `${[...left].join(", ")} is about nothing on offer, or is there twice` : null;
};

/** The decision these lines are owed to now, and what is wrong with the ones on it. */
const owed = (f: Facts): { readonly decision: DecisionRecord; readonly why: string } | null => {
  const d = strategyOf(f), why = d && isBeingDrawnUp(d) && setsOf(d).length ? wrongWith(d.outcomes ?? [], setsOf(d), f) : null;
  return d && why !== null ? { decision: d, why } : null;
};

export const hasRules: Guard = ofOwn("3.2.3", {
  says: "the decision on the pricing strategy holds a set of rules, and there is a product being made or sold, or a service with a price",
  reads: [DecisionRecord, Product, ServiceOffer].map(placeOf),
  lacks: (f) => {
    const d = strategyOf(f), stands = d !== undefined && d.status !== "withdrawn" && setsOf(d).length > 0;
    return [...(stands ? [] : [d?.status === "withdrawn" ? "nobody has withdrawn the decision on the pricing strategy" : "the decision pricing-strategy holds a set of rules to price by"]), ...(anyItem(f) ? [] : ["a product is being made or sold, or a service on offer has a price"])].join(" and ");
  },
  holds: (f) => { const d = strategyOf(f); return d !== undefined && d.status !== "withdrawn" && setsOf(d).length > 0 && anyItem(f); },
}, mine);
export const targetsSet: Check = ofOwn("3.2.3", {
  says: "every product and service on offer has its target price under each set of rules, or a line that says what is missing",
  reads: [DecisionRecord, Product, ServiceOffer, ValidationPricing, Competitor].map(placeOf),
  check: (f) => { const o = owed(f); return o ? { ok: false, why: o.why } : { ok: true, why: "every item on offer has its line under the rules on offer" }; },
}, mine);

export const prompts = {
  set: {
    id: "setPricingTargets",
    text: `For every item shown, say what price it would aim for under each set of rules. Write the lines in outcomes. tested_prices holds what buyers were tested at and what it costs, for the one item named in of. A line has an id: the set's id, a hyphen and the item's id, or the item's id alone when the target is the same under every set. projected says it in a sentence or two: the set by its id, the item by its name, the price to aim for, and where that price comes from. Aim for a price buyers were tested at that keeps to the set's rule on cost. A set that lets a first order go at cost says so, with that cost, beside the price of every later order. An item with tested prices but none that keeps to a set's rule gets a line that says so, with the cost and without the tested price. An item with a price it asks now and no tested price stays at that price, and its line says that its cost and what buyers would pay are not on record, so it is not checked against the rules. An item with neither gets one line that says no price can be named yet, because what it costs is not on record. When a rival shown sells the same thing, quote its price word for word beside the target, once for each item. evidence holds the ids of the records a line rests on: ${ValidationPricing.id} for tested prices and costs, the item's own id for a price it asks now, the rival's id for its price. Use no number that is not shown, and give no margin, discount or sum. now holds the lines there are, and no_longer_holds says what is wrong with them. Keep word for word what still holds.`,
  },
} as const;

export const setTargets = task.worker.generate({
  title: "Say what price each item would aim for under each set of rules", act: modify(DecisionRecord, ["outcomes"], names), reads: [], mayRead: [Product, ServiceOffer, ValidationPricing, Competitor],
  fills: ["id", "outcomes"], prompt: prompts.set,
  each: (f) => { const o = owed(f); return !o || !items(f).length ? [] : [{ about: STRATEGY, inputs: { sets: setsOf(o.decision).map((s) => ({ id: s.id, label: s.label })), items: items(f).map(({ id, name, price, currency }) => ({ id, name, ...(price === undefined ? {} : { asks_now: price, currency }) })), tested_prices: { of: all(f, ValidationPricing)[0]?.product, points: costedPoints(f) }, rivals: rivals(f), now: o.decision.outcomes ?? [], no_longer_holds: o.why } }]; },
  refuse: (r: Rec, f) => { const d = strategyOf(f); return d ? wrongWith((r.value as Partial<DecisionRecord>).outcomes ?? [], setsOf(d), f) : "there is no decision to add targets to"; },
});
