import { record, prop, undef, str, date, enumOf, list, ptr } from "../../../../model.ts"
import { sources, products, keyPeople } from "./shared-types.ts"

// Record 1.1.1/company: the ONE catalog entity for a real-world company (decision of Dec 12, 2026; settles D1/T08).
// It holds the union of the former competitor and substitute catalog properties, deduplicated, and no kind or role:
// "competitor" and "substitute" are roles in a tenant's relationship to the company (see company-relationship.ts).
// Writers (snapshot design, agreed Dec 12, 2026; closes R01): every company catalog property is written by Naive's
// catalog writer, naive.catalog-writer. The customer's 1.1.1 activities only read the catalog and write the company relationship.
// The record is versioned and append-only: engine/catalog/companies/<id>/v<N>.json.
export const schema = record({
  id: "1.1/company",
  name: "Company (catalog)",
  owner: "1.1",
  ownerStatus: "decided",
  route: undef("R05", "the old route strategy/competitors/[id] named a role; the catalog route of a company is not named"),
  keyedBy: "id",
  properties: {
    "id": prop({ type: str(), writer: "naive.catalog-writer", none: false, note: "the domain slug; set once" }),
    "name": prop({ type: str(), writer: "naive.catalog-writer", none: false, note: "set once" }),
    "domain": prop({ type: str(), writer: "naive.catalog-writer", none: false, note: "set once" }),
    "last_checked": prop({ type: date(), writer: "naive.catalog-writer", none: false }),
    "products[]": prop({ type: products, writer: "naive.catalog-writer", none: true, note: "embedded list; each product has a stable id (answer 9, P04 closed)" }),
    "strategy.positioning": prop({ type: str(), writer: "naive.catalog-writer", none: true, note: "their tagline or category claim, quoted verbatim" }),
    "strategy.go_to_market": prop({ type: enumOf(["self-serve", "sales-led", "partner", "marketplace"], undef("G10", "the full go_to_market list is not decided; the doc ends with ...")), writer: "naive.catalog-writer", none: true }),
    "strategy.target_customer": prop({ type: str(), writer: "naive.catalog-writer", none: true, note: "their words, quoted" }),
    "sources[]": prop({ type: sources, writer: "naive.catalog-writer", none: true, gaps: [undef("G11", "whether sources[] is one shared list or sits inside each property is not decided")] }),
    "key_people[]": prop({ type: keyPeople, writer: "naive.catalog-writer", none: true, note: "names and titles (answer 2); person records stay out of the baseline" }),
  },
})
