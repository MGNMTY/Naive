import { defineElement, undef } from "../../../../model.ts"
import { activity } from "../../../../effect/activity.ts"

export const element = defineElement({
  id: "1.1.1.2",
  pcf: 10021,
  name: "Analyze and evaluate competition",
  level: 4,
  parent: "1.1.1",
  origin: "apqc",
  writes: [
    { record: "1.1/company-relationship", properties: ["relationships[].anticipated_moves[]"] },
    { record: "venture/venture-profile", properties: ["industry"] },
  ],
  reads: [
    { record: "1.1/company", properties: ["id", "name", "domain", "last_checked", "products[]", "strategy.positioning", "strategy.go_to_market", "strategy.target_customer", "sources[]", "key_people[]"], fix: "F3", evidence: "declared" },
    { record: "1.1/company-relationship", properties: ["relationships[].role", "relationships[].status", "relationships[].dropped_reason", "relationships[].claims[]", "relationships[].strategy.target_customers[]", "relationships[].strategy.price_position"], fix: "F3", evidence: "declared" },
    { record: "1.1/signals", properties: "*", coarse: true, evidence: "declared" },
    { record: "2.1/product-portfolio", properties: ["performance-of-existing-products-services-against-market-opportunities"], fix: "F4", evidence: "declared" },
    { record: "3.1/icp", properties: "*", coarse: true, evidence: "declared" },
    { record: "1.1/industry", properties: ["rivalry", "supplier_power"], version: "earlier", fix: "F5", evidence: "declared" },
  ],
  external: ["external-world"],
  undefinedReads: [],
})

export const { read, write, run } = activity(element)
