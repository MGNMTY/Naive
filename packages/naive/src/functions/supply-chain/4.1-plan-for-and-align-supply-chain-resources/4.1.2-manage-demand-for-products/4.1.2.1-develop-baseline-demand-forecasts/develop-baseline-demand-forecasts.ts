import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { closedMonths, demandForecast, lastThreeMonths, monthFrom, orderedUnits, recentMean } from "../demand-by-month.ts";

/** The demand of the next whole month is forecast for each product ordered in the last three closed months: the mean of those of them that had an order. */
export const developBaselineDemandForecastsRule = (f: Facts): readonly Rec[] => {
  const closed = lastThreeMonths(f.today), next = monthFrom(f.today, 1);
  return [...new Set(orderedUnits(f).filter((o) => closed.includes(o.month)).map((o) => o.product))].map((product) => {
    const { units, months, orders } = recentMean(f, product);
    return demandForecast(f, {
      id: `demand-of-${product}-${next}-baseline`, scenario: "base", figures: [{ product, month: next, units }], basis: orders,
      because: [`Demand goes on as ${units} units a month, the mean of ${closedMonths(months)}`],
    });
  });
};
