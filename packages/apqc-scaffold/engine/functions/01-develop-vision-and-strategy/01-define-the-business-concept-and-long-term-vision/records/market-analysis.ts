import { record, prop, int, list, ptr } from "../../../../model.ts"
import { marketSize } from "./shared-types.ts"

// Record 1.1.1/market-analysis (answer 10, T06 closed; answer 1: essential). The venture's analysis of one catalog market.
// One file per market: venture/<tenant>/strategy/business-concept/markets/<market>.json.
// Keyed by (tenant, marketId); marketId points at the catalog market. Holds only the venture-relative numbers:
// serviceable and obtainable market, and the targeted segments. The total market size stays in the catalog.
// Written by 1.1.1.9 Analyze demographics.
export const schema = record({
  id: "1.1/market-analysis",
  name: "Market analysis (tenant)",
  owner: "1.1",
  ownerStatus: "decided",
  route: "strategy/business-concept/markets/[market]",
  keyedBy: null,
  properties: {
    "segments[]": prop({ type: list(ptr("1.1/demographic-segment")), writer: "1.1.1.9", none: true, note: "the catalog segments this market analysis counts; closes P06 (pointers, not objects)" }),
    "serviceable_market": prop({ type: marketSize, writer: "1.1.1.9", none: true, note: "the part of the total market this venture's offering can serve (SAM)" }),
    "obtainable_market": prop({ type: marketSize, writer: "1.1.1.9", none: true, note: "the part this venture can realistically win (SOM)" }),
    "market_version_at_entry": prop({ type: int(), writer: "1.1.1.9", none: false, note: "the catalog market version current when this analysis was created; only a number" }),
  },
})
