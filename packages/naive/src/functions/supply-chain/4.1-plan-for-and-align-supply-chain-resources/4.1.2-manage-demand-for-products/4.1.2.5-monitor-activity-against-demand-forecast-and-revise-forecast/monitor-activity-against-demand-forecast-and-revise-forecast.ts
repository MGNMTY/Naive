import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { held, named } from "../../../raise.ts";
import { closedMonths, type Demand, demandForecast, forecastMisses, type Miss, monthFrom, recentMean } from "../demand-by-month.ts";

const missed = (m: Miss): string =>
  `${m.product} in ${m.month}: forecast ${m.planned}, ${m.ordered === 0 ? "nothing was ordered" : `ordered ${m.ordered}, ${Math.round(m.apart * 100)}% apart`}`;

/**
 * A forecast is revised once for the latest closed month in which it was outside the line a person set. The months still
 * open take the baseline's mean for each product that missed, and every other product keeps its figure.
 */
export const monitorActivityAgainstDemandForecastAndReviseForecastRule = (f: Facts): readonly Rec[] => {
  const misses = forecastMisses(f), thisMonth = monthFrom(f.today, 0);
  return held(f, Forecast).flatMap(({ id, value }) => {
    const its = misses.filter((m) => m.forecast === id), latest = its.map((m) => m.month).toSorted().at(-1);
    if (latest === undefined) return [];
    const means = new Map([...new Set(its.map((m) => m.product))].map((product) => [product, recentMean(f, product)] as const));
    const [first, ...more] = value.lines.flatMap((l): readonly Demand[] =>
      l.measure === "units" && l.product && l.quantity !== undefined && /^\d{4}-\d{2}$/.test(l.period) && l.period >= thisMonth ? [{ product: l.product, month: l.period, units: means.get(l.product)?.units ?? l.quantity }] : []);
    if (first === undefined) return [];
    return [demandForecast(f, {
      id: `demand-revised-${id}-${latest}`, scenario: value.scenario, figures: [first, ...more],
      because: [...its.map(missed), ...[...means].map(([product, { units, months }]) => months.length === 0
        ? `${product}: nothing was ordered in the last three closed months, so none is forecast`
        : `${product} goes on as ${units} units a month, the mean of ${closedMonths(months)}`)],
      basis: [named(Forecast, id), ...its.flatMap((m) => m.orders.map((o) => named(SalesOrder, o))), ...[...means.values()].flatMap((m) => m.orders)],
    })];
  });
};
