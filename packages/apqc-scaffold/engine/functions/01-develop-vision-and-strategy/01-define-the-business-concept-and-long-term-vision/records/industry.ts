import { record, prop, str, int, enumOf } from "../../../../model.ts"
import { cell } from "./shared-types.ts"
import { SCALES, levelsOf } from "../../../../scales.ts"

// Record 1.1.1/industry: catalog, keyed by industry only (answer 4). Versioned: engine/catalog/industries/<id>/v<N>.json.
// Written only by naive.catalog-writer (answer 11); the venture holds only a pinned pointer (industry-relationship).
// Regulation moved to industry-regulation, keyed by (industry, jurisdiction) (answer 4).
// Scales: scales.ts (answer 5). cost_of_error is failure severity (answer 3).
const W = "naive.catalog-writer" as const
const rated = (name: keyof typeof SCALES) => cell(enumOf(levelsOf(SCALES[name])))
export const schema = record({
  id: "1.1/industry",
  name: "Industry anatomy (catalog)",
  owner: "1.1",
  ownerStatus: "decided",
  route: "engine/catalog/industries/[id]",
  keyedBy: "id",
  properties: {
    "id": prop({ type: str(), writer: W, none: false, note: "the industry slug; written by the catalog writer (answer 11)" }),
    "rivalry": prop({ type: rated("rivalry"), writer: W, none: true }),
    "supplier_power": prop({ type: rated("supplier_power"), writer: W, none: true }),
    "threat_of_substitutes": prop({ type: rated("threat_of_substitutes"), writer: W, none: true }),
    "buyer_power": prop({ type: rated("buyer_power"), writer: W, none: true }),
    "capital_intensity": prop({ type: rated("capital_intensity"), writer: W, none: true }),
    "time_to_revenue_days": prop({ type: cell(int()), writer: W, none: true }),
    "clockspeed": prop({ type: rated("clockspeed"), writer: W, none: true }),
    "threat_of_entrants": prop({ type: rated("threat_of_entrants"), writer: W, none: true }),
    "cost_of_error": prop({ type: rated("cost_of_error"), writer: W, none: true, note: "failure severity / criticality (IEC 61508, FDA device risk classes)" }),
  },
})
