import { record, prop, undef, str, num, int, bool, date, datetime, enumOf, list, obj, ptr } from "../../../../model.ts"
import { source, sources, products, claims, anticipatedMoves, signalEntry, cell } from "./shared-types.ts"

// Record 1.1.1/comparison-dimensions. Owner: 1.1.1. merged.json owner status: declared.
export const schema = record({
  id: "1.1/comparison-dimensions",
  name: "Comparison dimensions",
  owner: "1.1",
  ownerStatus: "declared",
  route: "strategy/comparison-dimensions",
  keyedBy: null,
  properties: {
    "dimensions[]": prop({ type: list(obj({name: str(), kind: enumOf(["measurable", "qualitative"])})), writer: "1.1.1.1", none: false, gaps: [undef("P07", "the shape of a dimension is inferred from decision 11 (each is measurable or qualitative); merged.json has *")], note: "a fixed per-venture set, proposed as a draft by 1.1.1.1 and approved by Torian" }),
  },
})
