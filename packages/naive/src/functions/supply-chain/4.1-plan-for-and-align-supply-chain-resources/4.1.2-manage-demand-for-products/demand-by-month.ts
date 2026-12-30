// What was ordered in each month, and where an approved demand forecast missed it. Three activities of this process read it. The two that write a demand forecast write it here.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { held, named } from "../../raise.ts";

/** The month that is `count` months after the one a day falls in, written like 2026-01. A count below zero goes back. */
export const monthFrom = (day: string, count: number): string => {
  const [year, month] = day.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(year, month - 1 + count, 1)).toISOString().slice(0, 7);
};
/** The last three closed months, the oldest first. */
export const lastThreeMonths = (today: string): readonly string[] => [-3, -2, -1].map((back) => monthFrom(today, back));

/** Units of one product on one sales order, in the month the order was placed. */
export type Ordered = { readonly order: string; readonly product: string; readonly units: number; readonly month: string };
/** Every order line that counts as demand: not on a draft or void order, and naming a product. */
export const orderedUnits = (f: Facts): readonly Ordered[] =>
  held(f, SalesOrder).filter((o) => o.value.status !== "draft" && o.value.status !== "void").flatMap((o) =>
    o.value.lines.flatMap((l) => l.product ? [{ order: o.id, product: l.product, units: l.quantity, month: monthFrom(o.value.issue_date, 0) }] : []));
/** The units of some order lines together. */
export const unitsOf = (lines: readonly Ordered[]): number => lines.reduce((sum, l) => sum + l.units, 0);

/** One forecast of a product for a closed month that was further from what was ordered than the line a person set. `apart` is a share of what was ordered. */
export type Miss = { readonly forecast: string; readonly product: string; readonly month: string; readonly planned: number; readonly ordered: number; readonly apart: number; readonly orders: readonly string[] };
/** How far a forecast was from what was ordered. With nothing ordered, a forecast of anything at all is wholly wrong. */
const howFar = (planned: number, ordered: number): number => ordered === 0 ? (planned === 0 ? 0 : 1) : Math.abs(planned - ordered) / ordered;

/** Every miss of the approved demand forecasts. A line that counts anything but units is another function's, such as Service Delivery's hours, and is not read. There is none until a person sets the line, on the active metric demand-forecast-error. */
export const forecastMisses = (f: Facts): readonly Miss[] => {
  const line = held(f, Metric).find((m) => m.id === "demand-forecast-error" && m.value.status === "active")?.value.bands?.breach;
  if (line === undefined) return [];
  const all = orderedUnits(f), thisMonth = monthFrom(f.today, 0);
  const closed = (period: string): boolean => /^\d{4}-\d{2}$/.test(period) && period < thisMonth;
  return held(f, Forecast).filter((x) => x.value.kind === "demand" && x.value.status === "approved").flatMap((x) => x.value.lines.flatMap((l) => {
    if (l.measure !== "units" || !l.product || l.quantity === undefined || !closed(l.period)) return [];
    const lines = all.filter((o) => o.product === l.product && o.month === l.period), ordered = unitsOf(lines), apart = howFar(l.quantity, ordered);
    return apart > line ? [{ forecast: x.id, product: l.product, month: l.period, planned: l.quantity, ordered, apart, orders: lines.map((o) => o.order) }] : [];
  }));
};

/** The mean units of a product over those of the last three closed months that had an order, or 0 when none had. */
export const recentMean = (f: Facts, product: string): { readonly units: number; readonly months: readonly string[]; readonly orders: readonly string[] } => {
  const lines = orderedUnits(f).filter((o) => o.product === product), months = lastThreeMonths(f.today).filter((m) => lines.some((o) => o.month === m));
  const counted = lines.filter((o) => months.includes(o.month));
  return { units: months.length === 0 ? 0 : unitsOf(counted) / months.length, months, orders: counted.map((o) => named(SalesOrder, o.order)) };
};

/** How many months a mean is of, and which. */
export const closedMonths = (months: readonly string[]): string => `${months.length} closed ${months.length === 1 ? "month" : "months"}: ${months.join(", ")}`;

/** One figure of a demand forecast. */
export type Demand = { readonly product: string; readonly month: string; readonly units: number };
/** What a drafted demand forecast says: its figures, why they are what they are with each mean in words, and the records they rest on. */
type Draft = { readonly id: string; readonly scenario: string; readonly figures: readonly [Demand, ...Demand[]]; readonly because: readonly string[]; readonly basis: readonly string[] };

/** The last day of a month written like 2026-02. */
const lastDay = (month: string): string => new Date(Date.parse(`${monthFrom(`${month}-01`, 1)}-01T00:00:00.000Z`) - 86_400_000).toISOString().slice(0, 10);

/**
 * The business's demand forecast as a draft, which only a person approves. When what it is worked out from moved while the
 * first draft waits, a second one names the first, which is left as it is. It goes by the reasons and never by the figures,
 * because a figure a person changed in the draft is theirs.
 */
export const demandForecast = (f: Facts, d: Draft): Rec => {
  const months = d.figures.map((x) => x.month).toSorted(), start = months[0] ?? d.figures[0].month, end = months.at(-1) ?? start;
  const lines = d.figures.map((x) => ({ period: x.month, measure: "units", product: x.product, quantity: x.units }));
  const rests = (basis: readonly string[]): string => `It rests on ${[...new Set(basis)].join(", ")}`;
  const draft = (id: string, basis: readonly string[]): Rec => ({ id, value: {
    id, kind: "demand", status: "draft", scenario: d.scenario, granularity: "month", period_start: `${start}-01`, period_end: lastDay(end), lines, assumptions: [...d.because, rests(basis)],
  } satisfies Forecast });
  const first = held(f, Forecast).find((x) => x.id === d.id);
  if (first === undefined || first.value.status !== "draft" || d.because.every((why) => first.value.assumptions?.includes(why))) return draft(d.id, d.basis);
  return draft(`${d.id}-2`, [named(Forecast, d.id), ...d.basis]);
};
