import { record, prop, str, int, date } from "../../../../model.ts"
import { source } from "./shared-types.ts"

// Record 1.1.1/demographic-segment: one catalog entity per demographic segment (T04 closed, Dec 12, 2026).
// Versioned and append-only like company: engine/catalog/segments/<id>/v<N>.json. Written only by naive.catalog-writer.
// Replaces UNDEFINED/demographic-segment. The five properties are the public dataset facts.
export const schema = record({
  id: "1.1/demographic-segment",
  name: "Demographic segment (catalog)",
  owner: "1.1",
  ownerStatus: "proposed",
  route: "engine/catalog/segments/[id]",
  keyedBy: "id",
  properties: {
    "id": prop({ type: str(), writer: "naive.catalog-writer", none: false, note: "the segment slug; added as the catalog key" }),
    "count": prop({ type: int(), writer: "naive.catalog-writer", none: false, note: "the five names come from the 1.1.1.9 postcondition (count, query, dataset id, source, date); merged.json has *" }),
    "query": prop({ type: str(), writer: "naive.catalog-writer", none: false }),
    "dataset_id": prop({ type: str(), writer: "naive.catalog-writer", none: false }),
    "source": prop({ type: source, writer: "naive.catalog-writer", none: false }),
    "date": prop({ type: date(), writer: "naive.catalog-writer", none: false }),
  },
})
