// What a product costs over its whole life (9.1.5.3): to develop and launch it, to make and run it, and to end it. The base
// case of the forecast gives the estimate, and each other case shows how far it can move.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { net, outlay, planFor } from "../../books.ts";
import { distinct, figuresOf, forEach, needs, tidy, type Worked } from "../../figures.ts";
import { listed, sum } from "../../../figures-and-words.ts";
import { valuesOf } from "../../../records-of-a-run.ts";
import { areCosted, BASE, budgetOf, casesOf, projectsFor, uncosted, unitsOf, type Case } from "../product-plans.ts";

const inLife = (f: Facts): readonly Product[] => valuesOf(f, Product).filter((p) => p.status !== undefined && p.status !== "retired");
const projectsOf = (f: Facts, p: Product): readonly Project[] => projectsFor(f, p, valuesOf(f, Product));
const stage = (c: Case, name: "operation" | "retirement"): Case["lines"] => c.lines.filter((l) => l.life_stage === name);
/** The cases that say how much of a product will be made. */
const livesOf = (f: Facts, product: string): readonly Case[] => casesOf(f, product, ["cost", "sales", "demand", "production"], (c) => unitsOf(stage(c, "operation")) > 0);
/** The amounts of a cost forecast. In a forecast of sales an amount is what customers pay, so it is no cost. */
const amounts = (c: Case, name: "operation" | "retirement", currency: string): number => c.kind !== "cost" ? 0 : sum(stage(c, name).flatMap((l) => l.amount?.currency === currency ? [l.amount.value] : []));

const lifeOf = (f: Facts, product: Product): Worked => {
  const { id } = product, one = planFor(f, id)?.unit_cost, projects = projectsOf(f, product), cases = livesOf(f, id), base = cases.find((c) => c.scenario === BASE);
  if (!one || !areCosted(projects) || !base) return { figures: {}, notes: [`${id} is left out, because ${!one ? "no approved list of parts says what one costs" : !base ? "no base case says how many will be made" : "no project says what it costs to develop and launch"}.`] };
  const { currency } = one, development_and_launch = budgetOf(projects, currency);
  const costOf = (c: Case) => { const running = unitsOf(stage(c, "operation")) * one.value + amounts(c, "operation", currency), retirement = amounts(c, "retirement", currency); return { development_and_launch, running, retirement, whole: tidy(development_and_launch + running + retirement) }; };
  const cost = costOf(base), named = outlay(f).filter((p) => p.product === id), spent = tidy(net(named.filter((p) => p.currency === currency))), looked = valuesOf(f, JournalEntry).length > 0;
  const planned = cases.filter((c) => c.kind === "cost").flatMap((c) => [...stage(c, "operation"), ...stage(c, "retirement")]).map((l) => l.amount?.currency), missing = uncosted(projects, currency), foreign = distinct([...named.map((p) => p.currency), ...planned]).filter((c) => c !== currency);
  return {
    figures: {
      "The cost of the whole life and of each stage": cost,
      "What has already been spent, beside what is still ahead": looked ? { spent, ahead: Math.max(0, cost.whole - spent) } : null,
      "How far the total moves in each other case of the forecast": Object.fromEntries(cases.filter((c) => c !== base).map((c) => [c.scenario, costOf(c).whole - cost.whole])),
    },
    notes: [
      ...(looked ? [] : ["Nothing is posted yet, so what has been spent is not known."]),
      ...(looked && spent > cost.whole ? [`More has been spent on ${id} already than its whole life was expected to cost.`] : []),
      ...(base.kind === "cost" && stage(base, "retirement").length ? [] : [`The forecast says nothing of what it costs to end ${id}.`]),
      ...(missing.length ? [`${listed(missing)} gives no budget in ${currency}, so ${id} costs more than this says.`] : []),
      ...(foreign.length ? [`Amounts for ${id} in ${listed(foreign)} are left out, because the plan is in ${currency}.`] : []),
    ],
  };
};
const work = (f: Facts): Worked => { const products = new Map(inLife(f).map((p) => [p.id, p])); return forEach([...products.keys()].toSorted(), (id) => { const p = products.get(id); return p ? lifeOf(f, p) : { figures: {}, notes: [] }; }); };

export const lifeCycleCost = {
  entry: both(
    needs(Product, "a product that is not retired and says what stage it is at", (_products, f) => inLife(f).length > 0),
    needs(BillOfMaterials, "an approved list of parts that says what one costs", (_plans, f) => inLife(f).some((p) => planFor(f, p.id)?.unit_cost)),
    needs(Project, "what it costs to develop and launch a product", (_projects, f) => inLife(f).some((p) => areCosted(projectsOf(f, p)))),
    needs(Forecast, "a base case that says how many will be made", (_forecasts, f) => inLife(f).some((p) => livesOf(f, p.id).some((c) => c.scenario === BASE))),
  ),
  exit: figuresOf("the cost of the whole life is said", [Product, BillOfMaterials, JournalEntry, Project, Forecast, LedgerAccount], work),
};
