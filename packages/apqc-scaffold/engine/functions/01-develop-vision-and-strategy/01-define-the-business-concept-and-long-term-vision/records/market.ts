import { record, prop, str } from "../../../../model.ts"
import { marketSize, sources } from "./shared-types.ts"

// Record 1.1.1/market (answer 10, T06 closed): a market as a public fact. Catalog, versioned: engine/catalog/markets/<id>/v<N>.json.
// Holds the total market size. Written only by naive.catalog-writer.
const W = "naive.catalog-writer" as const
export const schema = record({
  id: "1.1/market",
  name: "Market (catalog)",
  owner: "1.1",
  ownerStatus: "decided",
  route: "engine/catalog/markets/[id]",
  keyedBy: "id",
  properties: {
    "id": prop({ type: str(), writer: W, none: false }),
    "definition": prop({ type: str(), writer: W, none: false, note: "what is bought, by whom, where" }),
    "total_market_size": prop({ type: marketSize, writer: W, none: true }),
    "sources[]": prop({ type: sources, writer: W, none: true }),
  },
})
