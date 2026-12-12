import { record, prop, str, enumOf, ptr } from "../../../../model.ts"
import { cell } from "./shared-types.ts"
import { SCALES, levelsOf } from "../../../../scales.ts"

// Record 1.1.1/industry-regulation (answer 4): how regulated an industry is in one jurisdiction. Catalog, versioned:
// engine/catalog/industry-regulations/<industry>--<jurisdiction>/v<N>.json. Keyed by (industry, jurisdiction); the stored id is
// "<industry>--<jurisdiction>" (C23 checks it). Written only by naive.catalog-writer.
const W = "naive.catalog-writer" as const
export const schema = record({
  id: "1.1/industry-regulation",
  name: "Industry regulation by jurisdiction (catalog)",
  owner: "1.1",
  ownerStatus: "decided",
  route: "engine/catalog/industry-regulations/[industry]--[jurisdiction]",
  keyedBy: "id",
  properties: {
    "id": prop({ type: str(), writer: W, none: false, note: "<industry>--<jurisdiction>, the composite key" }),
    "industry": prop({ type: ptr("1.1/industry"), writer: W, none: false }),
    "jurisdiction": prop({ type: str(), writer: W, none: false, note: "ISO 3166 code, e.g. US or US-TX" }),
    "regulation": prop({ type: cell(enumOf(levelsOf(SCALES.regulation))), writer: W, none: true }),
  },
})
