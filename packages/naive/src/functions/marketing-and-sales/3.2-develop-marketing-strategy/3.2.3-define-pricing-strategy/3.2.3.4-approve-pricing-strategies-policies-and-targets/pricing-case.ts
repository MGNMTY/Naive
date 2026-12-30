// 3.2.3.4 "Approve pricing strategies/policies and targets": the case for and against the sets of rules and their target
// prices, and the choice to leave things as they are. With both on it, the decision is opened for the founder, who answers
// it once. A worker writes the reasons. Code gives the other choice and the state, notes which rules the reasons were
// written for, and sends back a price or a cost that no record holds.
import { modify, placeOf } from "../../../../../engine/program/acts.ts";
import { ofOwn, task, type Check, type Facts, type Guard, type Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";
import { citedIn, type Reason } from "../../../reasons-and-choices.ts";
import { all } from "../../../what-a-run-reads.ts";
import { numbersIn, says } from "../../../what-a-text-says.ts";
import { citesWrongly } from "../../what-a-reason-cites.ts";
import { costedPoints, drawnAt, isBeingDrawnUp, isWritten, isWrittenFor, mine, names, setsOf, STRATEGY, strategyOf, writtenFor } from "../pricing-question.ts";

const lists = (f: Facts): readonly PriceList[] => all(f, PriceList).filter((l) => l.status === "approved");
const goals = (f: Facts): readonly Goal[] => all(f, Goal).filter((g) => g.status === "active");
const promise = (f: Facts): ValueProposition | undefined => all(f, ValueProposition)[0];

const STAY = "Leave prices as they are", NONE = "Set no pricing strategy for now";
/** The choices beside the sets of rules: the one code gives, and any a person added. */
const optionsFor = (d: DecisionRecord, f: Facts): readonly string[] => [lists(f).length ? STAY : NONE, ...(d.options ?? []).filter((o) => o !== STAY && o !== NONE)];

/** Whether the targets are all in: whatever has a line under one set of rules has one under each, and any other line holds for all the sets. */
const isPriced = (d: DecisionRecord): boolean => {
  const ids = (d.outcomes ?? []).map((o) => o.id), sets = setsOf(d), items = new Set(sets.flatMap((s) => ids.flatMap((id) => (id.startsWith(`${s.id}-`) ? [id.slice(s.id.length + 1)] : []))));
  return sets.length > 0 && ids.length > 0 && sets.every((s) => [...items].every((item) => ids.includes(`${s.id}-${item}`)));
};

const cites = (r: Reason, ref: string): boolean => citedIn([r]).includes(ref);
/** What is wrong with the reasons as the records are now, or null. */
const wrongWith = (reasons: readonly Reason[], d: DecisionRecord, f: Facts): string | null => {
  const inForce = lists(f), points = costedPoints(f), sayings = [promise(f)?.statement, ...goals(f).map((g) => g.statement)].flatMap((s) => s === undefined ? [] : [s]), lines = inForce.flatMap((l) => l.lines);
  const aimed = (d.outcomes ?? []).flatMap((o) => numbersIn(o.projected)), known = new Map<string, unknown>([...inForce.map((l) => [l.id, l] as const), ...goals(f).map((g) => [g.id, g] as const), ...(points.length ? [[ValidationPricing.id, { points }] as const] : []), ...(promise(f) ? [[ValueProposition.id, promise(f)] as const] : [])]);
  const held = new Set([...aimed, ...lines.map((l) => l.price.value), ...points.flatMap((p) => [p.cost, p.amount]), ...setsOf(d).flatMap((s) => numbersIn(s.label))]);
  for (const r of reasons) {
    // The decision's own rules and targets are cited as a whole, and quoting them would only repeat what stands beside.
    const others = (r.citations ?? []).filter((c) => c.ref !== STRATEGY), wrong = others.length || !r.citations?.length ? citesWrongly({ claim: r.claim, citations: others }, known) : null;
    if (wrong !== null) return wrong;
    // Only a cited field makes code hold the claim to what the record says, so a promise or a goal has to be cited with its words.
    const loose = others.find((c) => c.locator === undefined && (c.ref === ValueProposition.id || goals(f).some((g) => g.id === c.ref)));
    if (loose) return `"${r.claim}" rests on ${loose.ref} and does not name the field it quotes`;
    const said = numbersIn(r.claim, [...sayings, ...lines.map((l) => l.name)]), nowhere = said.find((n) => !held.has(n));
    if (nowhere !== undefined) return `"${r.claim}" says ${nowhere}, which no record holds`;
    const list = inForce.find((l) => cites(r, l.id)), wrongLine = list?.lines.find((l) => says(r.claim, l.name));
    if (list && !list.lines.some((l) => says(r.claim, l.name) && says(r.claim, l.price.value))) return `"${r.claim}" does not say what ${wrongLine?.name ?? "a line of the list"} sells for today, ${(wrongLine ?? list.lines[0])?.price.value}`;
    if (cites(r, ValidationPricing.id)) {
      const costs = points.map((p) => p.cost).filter((c) => said.includes(c));
      if (!costs.length) return `"${r.claim}" does not say a cost on record: ${points.map((p) => p.cost).join(", ")}`;
      const prices = said.filter((n) => !costs.includes(n)), loses = prices.some((n) => n < Math.min(...costs));
      if (prices.length && r.kind === (loses ? "for" : "against")) return `"${r.claim}" speaks ${loses ? "against" : "for"} the target prices, by the numbers in it`;
    }
  }
  if (inForce.length && !reasons.some((r) => inForce.some((l) => cites(r, l.id)))) return "no reason sets the targets beside what buyers pay today";
  if (points.length && !reasons.some((r) => cites(r, ValidationPricing.id))) return "no reason says whether the targets cover what a unit costs";
  if (!points.length && !reasons.some((r) => r.kind === "against" && cites(r, STRATEGY))) return "no reason says that nobody can check the targets against a cost";
  return reasons.length ? null : "there is no reason";
};

/** The decision when it is to be finished or brought up to date, and why. */
const owed = (f: Facts): { readonly decision: DecisionRecord; readonly why: string } | null => {
  const d = strategyOf(f);
  if (!d || !isBeingDrawnUp(d) || !isPriced(d) || drawnAt(d) === undefined) return null;
  const why = !isWritten(d) ? "the reasons were not written for the rules on offer now" : wrongWith(d.reasons ?? [], d, f) ?? (JSON.stringify(d.options) === JSON.stringify(optionsFor(d, f)) ? null : "the choice to change nothing does not fit the price list in force");
  return why === null ? null : { decision: d, why };
};

export const hasTargets: Guard = ofOwn("3.2.3", {
  says: "the decision on the pricing strategy holds its sets of rules and the targets for each",
  reads: [placeOf(DecisionRecord)],
  lacks: (f) => { const d = strategyOf(f); return d?.status === "withdrawn" ? "nobody has withdrawn the decision on the pricing strategy" : d && setsOf(d).length ? "each set of rules has its target prices (3.2.3.3 adds them)" : "the decision pricing-strategy holds a set of rules to approve"; },
  holds: (f) => { const d = strategyOf(f); return d !== undefined && d.status !== "withdrawn" && isPriced(d); },
}, mine);
export const caseMade: Check = ofOwn("3.2.3", {
  says: "the decision on the pricing strategy is open with its case, written for the rules on it, or a person has it in hand",
  reads: [DecisionRecord, PriceList, ValidationPricing, ValueProposition, Goal].map(placeOf),
  check: (f) => { const o = owed(f); return o ? { ok: false, why: o.why } : { ok: true, why: "the founder has the whole case, or has answered it, put it off or withdrawn it" }; },
}, mine);

export const prompts = {
  write: {
    id: "makePricingCase",
    text: `A person is about to choose among the sets of rules in sets, with the target prices in targets, or to change nothing. Write in reasons what speaks for and against the change, each a claim in one plain sentence with its kind and the record it rests on in citations. First, how the targets stand beside what buyers pay today: name the thing as the list does, its price of today and the price aimed for, citing the list by its id with locator lines. When price_lists is empty, say that no price list is in force, citing ref ${STRATEGY} with locator outcomes. Its kind is context. Then whether the targets cover what a unit costs: name a cost shown and a target, kind for when the target covers it and against when it does not, citing ref ${ValidationPricing.id} with locator points. When costs is empty, say with kind against that nobody can tell whether the targets cover the cost, citing ref ${STRATEGY} with locator outcomes. Then, when promise bears on price, whether the targets fit it or pull against it, quoting it word for word and citing ref ${ValueProposition.id} with locator statement. Then the same for each goal shown that has to do with what the business earns or whom it reaches, citing its id with locator statement. Leave out a promise or a goal that has nothing to do with prices. Use no number that is not shown, and work none out. now holds the reasons there are, and no_longer_holds says what is wrong with them. Keep word for word what still holds.`,
  },
} as const;

/** What a worker may have copied of the note on the first reason is code's to give, so it is taken off and put on again. */
const plain = (r: Reason): Reason => ({ ...r, ...(r.citations ? { citations: r.citations.filter((c) => !isWrittenFor(c)) } : {}) });
export const makeCase = task.worker.generate({
  title: "Say what speaks for and against the rules and their target prices, and open the question", act: modify(DecisionRecord, ["options", "reasons", "status"], names), reads: [], mayRead: [PriceList, ValidationPricing, ValueProposition, Goal],
  fills: ["id", "reasons"], prompt: prompts.write,
  each: (f) => {
    const o = owed(f);
    return !o ? [] : [{
      about: STRATEGY, fixed: { options: optionsFor(o.decision, f), status: "open" },
      inputs: { sets: setsOf(o.decision).map(({ id, label, why }) => ({ id, label, why })), rules_drawn_up_at: drawnAt(o.decision), targets: o.decision.outcomes, price_lists: lists(f).map((l) => ({ id: l.id, name: l.name, lines: l.lines })), costs: costedPoints(f), promise: promise(f)?.statement ?? null, goals: goals(f).map((g) => ({ id: g.id, statement: g.statement })), now: (o.decision.reasons ?? []).map(plain), no_longer_holds: o.why },
    }];
  },
  refuse: (r: Rec, f) => { const d = strategyOf(f); return d ? wrongWith(((r.value as Partial<DecisionRecord>).reasons ?? []).map(plain), d, f) : "there is no decision to make a case for"; },
  finish: (r: Rec, f) => {
    const d = strategyOf(f), at = d && drawnAt(d), reasons = ((r.value as Partial<DecisionRecord>).reasons ?? []).map(plain);
    return at === undefined ? r : { ...r, value: { ...r.value, reasons: reasons.map((x, n) => n ? x : { ...x, citations: [...(x.citations ?? []), writtenFor(at)] }) } };
  },
});
