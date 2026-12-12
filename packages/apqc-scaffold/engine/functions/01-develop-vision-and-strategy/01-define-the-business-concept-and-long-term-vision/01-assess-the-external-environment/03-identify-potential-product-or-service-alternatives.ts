import { defineElement, undef } from "../../../../model.ts"

export const element = defineElement({
  id: "1.1.1.3",
  pcf: 21421,
  name: "Identify potential product or service alternatives",
  level: 4,
  parent: "1.1.1",
  origin: "apqc",
  writes: [
    { record: "1.1/company-relationship", properties: ["relationships[].against", "relationships[].role", "relationships[].status", "relationships[].dropped_reason", "relationships[].claims[]", "relationships[].strategy.target_customers[]", "relationships[].strategy.price_position", "relationships[].against_company_product", "relationships[].company_version_at_entry"] },
    { record: "platform/decisions", properties: ["continue-or-stop"] },
  ],
  reads: [
    { record: "1.1/company", properties: ["id", "name", "domain", "last_checked", "products[]", "strategy.positioning", "strategy.go_to_market", "strategy.target_customer", "sources[]", "key_people[]"], fix: "F7", evidence: "declared" },
    { record: "1.1/company-relationship", properties: ["relationships[].role", "relationships[].status", "relationships[].dropped_reason", "relationships[].claims[]", "relationships[].strategy.target_customers[]", "relationships[].strategy.price_position"], fix: "F7", evidence: "declared" },
    { record: "1.1/company-relationship", properties: "*", coarse: true, version: "earlier", fix: "F8", evidence: "declared" },
    { record: "1.1/industry", properties: ["rivalry"], evidence: "declared" },
    { record: "2.1/product-portfolio", properties: ["performance-of-existing-products-services-against-market-opportunities"], fix: "F9", evidence: "declared" },
    { record: "1.2/icp", properties: "*", coarse: true, evidence: "declared" },
    { record: "1.1/problem", properties: "*", coarse: true, evidence: "declared" },
    { record: "platform/decisions", properties: ["continue-or-stop"], version: "earlier", fix: "F10", evidence: "declared" },
  ],
  external: ["external-world"],
  undefinedReads: [],
})
