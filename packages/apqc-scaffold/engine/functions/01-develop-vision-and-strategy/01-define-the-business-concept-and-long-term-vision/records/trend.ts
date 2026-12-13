import { record, prop, undef, str, date, enumOf, list } from "../../../../model.ts"
import { sources } from "./shared-types.ts"

// Record 1.1.1/trend: one catalog entity per trend (T02 closed, Dec 12, 2026). Versioned and append-only like company:
// engine/catalog/trends/<id>/v<N>.json. Written only by naive.catalog-writer.
// The old record 1.1.1/trends held five lists named by PCF ids (10022 economic, 10023 political and regulatory,
// 10027 environmental, 10026 social and cultural, 10024 new technologies). Each list item becomes one trend entity,
// and "category" keeps which list it came from.
export const schema = record({
  id: "1.1/trend",
  name: "Trend (catalog)",
  owner: "1.1",
  ownerStatus: "proposed",
  route: undef("G08", "route is not named"),
  keyedBy: "id",
  properties: {
    "id": prop({ type: str(), writer: "naive.catalog-writer", none: false, note: "the trend slug" }),
    "category": prop({ type: enumOf(["economic", "political-regulatory", "environmental", "social-cultural", "technology"]), writer: "naive.catalog-writer", none: false, note: "which of the five old trend lists (10022, 10023, 10027, 10026, 10024) the trend came from" }),
    "text": prop({ type: str(), writer: "naive.catalog-writer", none: false, note: "the trend, as a public fact" }),
    "geography": prop({ type: str(), writer: "naive.catalog-writer", none: true, note: "where the trend holds" }),
    "true_on": prop({ type: date(), writer: "naive.catalog-writer", none: false }),
    "sources[]": prop({ type: sources, writer: "naive.catalog-writer", none: true }),
  },
})
