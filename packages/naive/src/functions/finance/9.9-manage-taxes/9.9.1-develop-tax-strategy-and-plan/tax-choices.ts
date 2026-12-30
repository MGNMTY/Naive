// The two choices a founder makes about tax for a year (9.9.1): how the business deals with tax in every place that taxes
// it, and which steps it takes to lower the tax on its profit. Code works out the places, the options, the tax and the
// dates. A model says each option in words, and only a person chooses.
import type { Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import type { Want } from "../../asks-for-records.ts";
import { leftOut, rounded } from "../../figures-and-words.ts";
import { addMonths, asking, plain, type Findings } from "../../findings.ts";
import { todayOf, valuesOf } from "../../records-of-a-run.ts";
import { choosing, type Choice } from "../tax-decisions.ts";
import { askAbout, byId, countryOf, dueOf, homeOf, isOften, isProfitTax, isUnanswered, monthsIn, nameOfTax, NO_STRATEGY, periodBefore, refOf, strategyOf, sum, taxDuties } from "../tax-records.ts";

const nothing: Findings = { wants: [], lacks: [], figures: {} };
const yearOf = (f: Facts): string => todayOf(f).slice(0, 4);
const unique = (xs: readonly string[]): readonly string[] => [...new Set(xs)];
/** What stops the work: the things that cannot be used, where nothing of their kind can. */
const stops = (usable: readonly unknown[], unusable: readonly string[]): readonly string[] => usable.length ? [] : unusable;

// 9.9.1.1

/** The records the strategy rests on. What is unclear beside something clear is named as open and holds nothing up. */
const placesOf = (f: Facts) => {
  const regs = valuesOf(f, TaxRegistration).filter((r) => r.status !== "retired").toSorted(byId), tied = regs.filter((r) => r.nexus?.length);
  const duties = taxDuties(f).filter((o) => o.status !== "not-applicable").toSorted(byId), clear = duties.filter((o) => !isUnanswered(f, o));
  const sold = valuesOf(f, Product).filter((p) => p.status === "live").map((p) => ({ name: p.name, offering: p.offering, places: [p.market ?? []].flat().flatMap((m) => m.geography ? [m.geography] : []) })), placed = sold.filter((p) => p.places.length);
  const untied = regs.filter((r) => !r.nexus?.length).map((r) => `what ties the business to ${r.jurisdiction}, on the tax registration ${r.id}`), late = duties.filter((o) => isUnanswered(f, o)).map(askAbout), unplaced = sold.filter((p) => !p.places.length).map((p) => `where the product ${p.name} is sold`);
  const unit = valuesOf(f, Ownership)[0]?.unit, form = unit === "percent" ? ["the legal form of the business, because a split in percent can be a partnership or no form at all"] : [];
  return { regs: tied, duties: clear, sold: placed, unit, open: [...untied, ...late, ...unplaced], lacks: [...stops(tied, untied), ...stops(clear, late), ...stops(placed, unplaced), ...form] };
};
const placeWords = (regs: readonly TaxRegistration[]): string => regs.map((r) => `${r.jurisdiction} (${r.tax_scheme})`).join(" and ");
const strategyId = (f: Facts): string => `tax-strategy-${yearOf(f)}`;
export const strategyChoices = (f: Facts): readonly Choice[] => {
  const { regs, duties, sold, unit, open, lacks } = placesOf(f), year = yearOf(f), id = strategyId(f);
  if (lacks.length || !unit) return [];
  return [{
    id, settled: { question: regs.length ? `How does the business deal with tax in ${year} in ${placeWords(regs)}?` : `How does the business deal with tax in ${year}, with no tax registration in force?` },
    options: [{ id: "plain-reliefs", means: "Pay what is owed and use only the reliefs the law plainly gives." }, { id: "tested-reliefs", means: "Also use reliefs that an adviser thinks will stand if the authority asks." }],
    shows: {
      places: regs.map((r) => ({ ref: refOf(TaxRegistration, r.id), place: r.jurisdiction, tax: nameOfTax(r), rate_percent: r.rate_percent, ties: (r.nexus ?? []).map((n) => n.detail), exempt_because: r.exemption_reason })),
      duties: duties.map((o) => ({ ref: refOf(Obligation, o.id), title: o.title, authority: o.authority, law: o.basis, comes_round: o.recurrence })), products: sold, held_in: unit, still_open: open,
    },
    refs: [...regs.map((r) => refOf(TaxRegistration, r.id)), ...duties.map((o) => refOf(Obligation, o.id)), ...(regs.length || duties.length ? [] : [refOf(Ownership, "ownership")])],
    must: unique([...regs.flatMap((r) => (r.nexus ?? []).map((n) => plain(n.detail))), ...duties.map((o) => o.basis), ...sold.flatMap((p) => p.places), unit]),
  }];
};
const strategyFindings = (f: Facts): Findings => {
  const { regs, duties, open, lacks } = placesOf(f), id = strategyId(f);
  if (lacks.length) return { ...nothing, lacks };
  const owners = unique(duties.map((o) => o.owner)), basis = [...duties.map((o) => `obligation/${o.id}`), ...regs.map((r) => `tax-registration/${r.id}`)];
  const rules: Want = {
    type: Policy, subject: { type: DecisionRecord, id }, of: basis[0] ?? "", basis,
    about: `Write down the tax policy that follows from the answer to ${id} once it is given: what the business will and will not do to lower its tax, how much tax risk it accepts, and who answers for tax.${regs.length ? ` It covers ${placeWords(regs)}.` : ""}${owners.length ? ` Today ${owners.join(" and ")} ${owners.length === 1 ? "answers" : "answer"} for the tax duties.` : ""}`,
  };
  return {
    lacks: [], wants: [rules], notes: open.map((o) => `the strategy still has to learn ${o}`),
    figures: { "Every place that taxes the business, for which tax, and what ties the business to it": Object.fromEntries(regs.map((r) => [r.id, { place: r.jurisdiction, tax: r.tax_scheme, ties: (r.nexus ?? []).map((n) => n.detail) }])) },
  };
};
export const taxStrategy = choosing(asking({ from: "9.9.1.1", types: [Policy], about: { [Policy.id]: [DecisionRecord] }, reads: [TaxRegistration, Obligation, Product, Ownership], find: strategyFindings }), "tax-strategy-", strategyChoices);

// 9.9.1.2

const PROFIT = "taxable profit", AFTER = "taxable profit after: ", NO_STEP = "no-step";
const slug = (words: string): string => words.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
interface Step { readonly id: string; readonly name: string; readonly profit: number; readonly saves: number }
interface Plan { readonly regs: readonly TaxRegistration[]; readonly forecast: Forecast; readonly currency: string; readonly profit: number; readonly steps: readonly Step[] }
/** A loss is not taxed. */
const taxOn = (profit: number, r: TaxRegistration): number => rounded(Math.max(0, profit) * (r.rate_percent ?? 0) / 100);
const planOf = (f: Facts): Plan | { readonly lacks: readonly string[] } | null => {
  const year = yearOf(f), home = homeOf(valuesOf(f, TaxRegistration)), all = valuesOf(f, TaxRegistration).filter((r) => isProfitTax(r) && r.status !== "retired" && !r.exemption_reason).toSorted(byId);
  if (!all.length) return null;
  if (!home) return { lacks: ["which country the business is at home in, on a tax registration"] };
  const regs = all.filter((r) => countryOf(r) === home), forecast = valuesOf(f, Forecast).filter((x) => x.status === "approved" && x.scenario === "base" && !x.project && x.period_start <= `${year}-01-01` && x.period_end >= `${year}-12-31` && x.lines.some((l) => l.measure === PROFIT))[0];
  const lines = (forecast?.lines ?? []).filter((l) => l.period.startsWith(year) && (l.measure === PROFIT || l.measure.startsWith(AFTER))), currencies = unique(lines.flatMap((l) => l.amount ? [l.amount.currency] : []));
  const lacks = [
    ...regs.filter((r) => r.rate_percent === undefined).map((r) => `the rate on the tax registration ${r.id}`),
    ...(!forecast ? [`an approved base forecast of the taxable profit of the whole business for ${year}`] : lines.some((l) => !l.amount) ? [`an amount on each line of the taxable profit in the forecast ${forecast.id}`] : currencies.length > 1 ? [`the taxable profit in one currency in the forecast ${forecast.id}`] : []),
  ];
  if (lacks.length || !forecast) return { lacks };
  if (!regs.length) return null;
  const total = (measure: string): number => sum(lines.filter((l) => l.measure === measure).map((l) => l.amount?.value ?? 0)), profit = total(PROFIT), tax = (p: number): number => sum(regs.map((r) => taxOn(p, r)));
  const steps = unique(lines.map((l) => l.measure).filter((m) => m.startsWith(AFTER))).map((m) => ({ id: slug(m.slice(AFTER.length)), name: m.slice(AFTER.length), profit: total(m), saves: rounded(tax(profit) - tax(total(m))) }));
  return { regs, forecast, currency: currencies[0] ?? "", profit, steps };
};
interface Instalment { readonly due: string; readonly amount: number; readonly tax?: string }
/** When the tax of the year is paid: each date whose period is in the year, from the duty or the registration. */
const instalments = (f: Facts, { regs, profit }: Plan): readonly Instalment[] => regs.flatMap((r) => {
  const next = dueOf(f, r), often = ["due" in next ? next.duty?.recurrence : undefined, r.filing_frequency].find(isOften);
  if (!("due" in next)) return [];
  const parts = often ? 12 / monthsIn(often) : 1, dates = often ? Array.from({ length: parts * 2 }, (_, n) => addMonths(next.due, n * monthsIn(often))).filter((d) => periodBefore(often, d).start.startsWith(yearOf(f))) : [next.due];
  return dates.map((due) => ({ due, amount: rounded(taxOn(profit, r) / parts), ...(regs.length > 1 ? { tax: r.id } : {}) }));
}).toSorted((a, b) => a.due.localeCompare(b.due));
/** What still has to be asked before the plan can be drawn up. */
const planLacks = (f: Facts, plan: Plan): readonly string[] => [...(strategyOf(f) ? [] : [NO_STRATEGY]), ...plan.regs.flatMap((r) => { const next = dueOf(f, r); return "lacks" in next ? [next.lacks] : []; })];
export const planChoices = (f: Facts): readonly Choice[] => {
  const plan = planOf(f), strategy = strategyOf(f), year = yearOf(f);
  if (!plan || "lacks" in plan || !strategy || planLacks(f, plan).length) return [];
  const { regs, forecast, currency, profit, steps } = plan, good = steps.filter((s) => s.saves > 0), before = sum(regs.map((r) => taxOn(profit, r))), first = instalments(f, plan)[0];
  if (!good.length) return [];
  const rates = regs.map((r) => `${r.rate_percent} percent`);
  return [{
    id: `tax-plan-${year}`,
    settled: {
      question: `Which steps does the business take to lower its tax for ${year}, on the ${forecast.scenario} forecast?`, ...(first ? { due: `${first.due}T00:00:00Z` } : {}),
      outcomes: good.map((s) => ({ id: s.id, projected: `${s.saves} ${currency} less tax`, by: `${year}-12-31`, measure: `The tax for ${year} without the step, which is ${before} ${currency}` })),
    },
    options: [...good.map((s) => ({ id: s.id, means: `${s.name}. The taxable profit falls from ${profit} to ${s.profit} ${currency}, which saves ${s.saves} ${currency} of tax.` })), { id: NO_STEP, means: `Take no step. The tax stays at ${before} ${currency}.` }],
    shows: {
      strategy: { ref: refOf(DecisionRecord, strategy.id), question: strategy.question, answer: strategy.answer }, taxes: regs.map((r) => ({ ref: refOf(TaxRegistration, r.id), tax: nameOfTax(r), place: r.jurisdiction, rate_percent: r.rate_percent })),
      forecast: { ref: refOf(Forecast, forecast.id), scenario: forecast.scenario, assumptions: forecast.assumptions ?? [], lines: forecast.lines }, taxable_profit: `${profit} ${currency}`, tax_without_a_step: `${before} ${currency}`,
    },
    refs: [refOf(DecisionRecord, strategy.id), refOf(Forecast, forecast.id), ...regs.map((r) => refOf(TaxRegistration, r.id))],
    must: unique([strategy.answer, ...rates, String(profit), ...good.map((s) => String(s.profit)), String(before)]),
  }];
};
const planFindings = (f: Facts): Findings => {
  const plan = planOf(f);
  if (!plan) return { ...nothing, ready: true };
  const lacks = "lacks" in plan ? plan.lacks : planLacks(f, plan);
  if ("lacks" in plan || lacks.length) return { ...nothing, lacks };
  const { regs, profit, steps, forecast } = plan, abroad = valuesOf(f, TaxRegistration).filter((r) => isProfitTax(r) && r.status !== "retired" && !regs.includes(r)).map((r) => r.id);
  return {
    ...nothing, ready: true,
    notes: [...leftOut(steps.filter((s) => s.saves <= 0).map((s) => s.name), "it saves no tax"), ...leftOut(abroad, `the forecast ${forecast.id} does not say which profit was made there`)],
    figures: {
      "The tax expected for each tax and place, before and after the steps": Object.fromEntries(regs.map((r) => { const before = taxOn(profit, r); return [r.id, { before, after: rounded(Math.max(0, before - sum(steps.map((s) => Math.max(0, before - taxOn(s.profit, r)))))) }]; })),
      "When each instalment is due, and how much it should be": instalments(f, plan),
    },
  };
};
export const taxPlan = choosing({ from: "9.9.1.2", reads: [DecisionRecord, Forecast, TaxRegistration], awaits: [Obligation], find: planFindings }, "tax-plan-", planChoices);
