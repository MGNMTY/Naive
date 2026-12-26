// Whether a new product pays for its launch (9.1.5.2): how many must sell to cover it and to reach the profit goal, and
// the first period by which the forecast says that many have sold.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { distinct, figuresOf, forEach, needs, tidy, type Worked } from "../../figures.ts";
import { listed } from "../../../figures-and-words.ts";
import { valuesOf } from "../../../records-of-a-run.ts";
import { about, areCosted, BASE, budgetOf, casesOf, projectsFor, uncosted, unitsOf, type Case, type Named } from "../product-plans.ts";

/** One price a new product was tried at, with what one costs to make. */
interface Offer { readonly name: string; readonly product: string; readonly price: number; readonly cost: number; readonly currency: string }
const offersOf = (f: Facts): readonly Offer[] => valuesOf(f, ValidationPricing).flatMap((v) => {
  const costed = (v.points ?? []).flatMap((p) => p.cost === undefined ? [] : [{ ...p, cost: p.cost }]);
  return costed.map((p) => ({ name: costed.length > 1 ? `${v.product}, ${p.name}` : v.product, product: v.product, price: p.amount, cost: p.cost, currency: p.currency }));
});
const productsOf = (f: Facts): readonly Named[] => distinct(valuesOf(f, ValidationPricing).map((v) => v.product)).map((id) => ({ id }));

/** The profit a product is meant to make, from an active goal that gives a figure in its currency. */
const profitGoal = (f: Facts, offer: Offer): number | null => {
  const goals = valuesOf(f, Goal).filter((g) => g.status === "active").toSorted((a, b) => (a.due ?? "9").localeCompare(b.due ?? "9") || a.id.localeCompare(b.id));
  const own = about(goals, (g) => [g.id, g.statement, ...(g.measures ?? []).map((m) => m.statement)].join(" "), { id: offer.product }, productsOf(f));
  const targets = own.flatMap((g) => (g.measures ?? []).filter((m) => m.unit === offer.currency && /profit/i.test(`${m.statement} ${g.statement}`)).map((m) => m.target));
  return targets.map((t) => t === undefined || t === "" ? NaN : Number(t)).find(Number.isFinite) ?? null;
};
/** The case to plan on: the base case when it says what it rests on, or else the one that sells the fewest. */
const planned = (cases: readonly Case[]): Case | undefined => cases.find((c) => c.scenario === BASE && c.rests) ?? cases.toSorted((a, b) => unitsOf(a.lines) - unitsOf(b.lines))[0];
const paidBackIn = (lines: Case["lines"], margin: number, launch: number): string | null => {
  let earned = 0;
  for (const l of lines) { earned = tidy(earned + (l.quantity ?? 0) * margin); if (earned >= launch) return l.period; }
  return null;
};

const caseFor = (f: Facts, offer: Offer): Worked => {
  const { name, product, currency } = offer, projects = projectsFor(f, { id: product }, productsOf(f)), missing = uncosted(projects, currency), margin = tidy(offer.price - offer.cost);
  if (!areCosted(projects)) return { figures: {}, notes: [`No project says what the launch of ${product} costs.`] };
  if (margin <= 0) return { figures: {}, notes: [`${name} sells for no more than it costs to make, so no number of sales pays for its launch.`] };
  const launch = budgetOf(projects, currency), goal = profitGoal(f, offer), plan = planned(casesOf(f, product, ["sales", "demand"])), back = plan && launch > 0 ? paidBackIn(plan.lines, margin, launch) : null, toEarn = (amount: number): number => Math.ceil(tidy(amount / margin));
  const notBack = launch === 0 ? `Nothing is planned to be spent on the launch of ${product}, so there is nothing to earn back.` : !plan ? `No approved forecast says how many of ${product} will sell.` : back === null ? `The ${plan.scenario} case of the forecast does not pay back the launch of ${name}.` : null;
  return {
    figures: { "How many must sell to cover the costs, and how many to reach the profit goal": { to_cover_costs: toEarn(launch), to_reach_goal: goal === null ? null : toEarn(launch + goal) }, "When the money spent on the launch is expected back": back },
    notes: [
      ...(missing.length ? [`${listed(missing)} gives no budget in ${currency}, so the launch of ${product} costs more than this says.`] : []),
      ...(goal === null ? [`No active goal gives a profit for ${product} in ${currency}.`] : []),
      ...(notBack === null ? [] : [notBack]),
      ...(plan && !(plan.scenario === BASE && plan.rests) ? [`No base case for ${product} says what it rests on, so the case that sells the fewest is used.`] : []),
    ],
  };
};
const work = (f: Facts): Worked => { const offers = new Map(offersOf(f).map((o) => [o.name, o])); return forEach([...offers.keys()].toSorted(), (name) => { const offer = offers.get(name); return offer ? caseFor(f, offer) : { figures: {}, notes: [] }; }); };

export const newProductCase = {
  entry: both(
    needs(ValidationPricing, "a price tried for a new product, with what one costs to make", (_prices, f) => offersOf(f).length > 0),
    needs(Forecast, "a forecast of what will sell"),
    needs(Project, "what the launch of a new product costs", (_projects, f) => productsOf(f).some((p) => areCosted(projectsFor(f, p, productsOf(f))))),
  ),
  exit: figuresOf("the case for each new product is worked out", [ValidationPricing, Forecast, Project, Goal], work),
};
