import { record, prop, str, list } from "../../../../model.ts"

// Record 1.1/jurisdictions (answer 4): where this venture operates. Venture-wide tenant record, no catalog pointer.
// Lives at the L2 level, venture/<tenant>/strategy/business-concept/jurisdictions.json (answer R0, Dec 12, 2026): 1.1.1 only reads it.
// Together with the industry pointer it selects the catalog industry-regulation records that apply: (industry, jurisdiction).
// Written by 1.1.4.1 Define the strategic vision (judgment call: where the venture operates is part of its vision).
export const schema = record({
  id: "1.1/jurisdictions",
  name: "Jurisdictions (tenant)",
  owner: "1.1",
  ownerStatus: "decided",
  route: "strategy/business-concept/jurisdictions",
  keyedBy: null,
  properties: {
    "jurisdictions[]": prop({ type: list(str()), writer: "1.1.4.1", none: false, note: "ISO 3166 codes, e.g. US or US-TX" }),
  },
})
