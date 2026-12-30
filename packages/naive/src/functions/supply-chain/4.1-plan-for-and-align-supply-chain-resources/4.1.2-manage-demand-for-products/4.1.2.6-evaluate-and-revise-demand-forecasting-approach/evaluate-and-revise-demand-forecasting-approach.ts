import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { question } from "../../../raise.ts";
import { forecastMisses, lastThreeMonths } from "../demand-by-month.ts";

/** A person is asked whether to forecast a product another way when its forecast missed the line in each of the last three closed months. */
export const evaluateAndReviseDemandForecastingApproachRule = (f: Facts): readonly Rec[] => {
  const closed = lastThreeMonths(f.today), misses = forecastMisses(f).filter((m) => closed.includes(m.month));
  return [...new Set(misses.map((m) => m.product))].flatMap((product) => {
    const its = misses.filter((m) => m.product === product);
    if (!closed.every((month) => its.some((m) => m.month === month))) return [];
    return [question(`forecast-method-${product}`, `Forecast ${product} another way?`,
      ["Keep the way it is done", "Use the same month last year", "A person gives the figure"],
      its.map((m) => `${m.month}: forecast ${m.planned}, ordered ${m.ordered === 0 ? "nothing" : m.ordered}`).join("; "))];
  });
};
