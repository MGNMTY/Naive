import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import type { MarketAnatomy } from "../../../../../records/types/records.d.ts";
import { recordsIn } from "../../../what-the-rules-read.ts";

/** The serviceable market cell of the business's primary market is anything but unknown. */
export const serviceableMarketKnown = Effect.fn("serviceableMarketKnown")(function* (ctx: StepContext) {
  const all = (yield* recordsIn<MarketAnatomy>(ctx.dir, "markets")).map((m) => m.record);
  if (!all.length) return { holds: false, why: "the business holds no market record, so there is no serviceable market to set a share against" };
  const market = all.find((m) => m.primary) ?? all[0];
  const cell = market.cells?.serviceable_market_usd;
  if (!cell || cell.status === "unknown") return { holds: false, why: `the serviceable market of market ${market.id} is ${cell ? "unknown" : "not on the record"}, so a share of it would be a share of nothing` };
  return { holds: true, why: `the serviceable market of market ${market.id} is ${cell.status}${cell.value === undefined ? "" : ` at ${cell.value} USD a year`}, which the step's own words cover: it says to call the share an estimate when the figure is estimated` };
});

/** The rule element 3.4.3.1 runs. */
export const calculateProductMarketShareRule: CodeStep = { element: "3.4.3.1", from: "marketing-and-sales/3-4-3-establish-overall-sales-budgets", step: "calculate-product-market-share", kind: "test", run: serviceableMarketKnown };
