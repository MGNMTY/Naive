import { defineElement, undef } from "../../../../model.ts"
import { activity } from "../../../../effect/activity.ts"

export const element = defineElement({
  id: "1.1.1.10",
  pcf: 16790,
  name: "Evaluate intellectual property",
  level: 4,
  parent: "1.1.1",
  origin: "apqc",
  writes: [
  ],
  reads: [
    { record: "venture/venture-profile", properties: "*", coarse: true, evidence: "declared" },
    { record: "2.1/product-portfolio", properties: ["performance-of-existing-products-services-against-market-opportunities"], fix: "F15", evidence: "declared" },
    { record: "1.1/company", properties: ["id", "name", "domain", "last_checked", "products[]", "strategy.positioning", "strategy.go_to_market", "strategy.target_customer", "sources[]", "key_people[]"], fix: "F16", evidence: "declared" },
    { record: "1.1/company-relationship", properties: ["relationships[].role", "relationships[].status", "relationships[].dropped_reason", "relationships[].claims[]", "relationships[].strategy.target_customers[]", "relationships[].strategy.price_position"], fix: "F16", evidence: "declared" },
    { record: "1.1/industry", properties: ["threat_of_entrants"], version: "earlier", fix: "F17", evidence: "declared" },
    { record: "12.4/ip-portfolio", properties: ["rights[]", "applications[]", "royalties[]", "misuse_findings[]", "rules", "licensing_terms", "license_options[]"], coarse: true, aliasedFrom: "UNDEFINED/ip-asset", evidence: "declared" },
  ],
  external: [],
  undefinedReads: [undef("P09", "where IP threats are found: the PCF definition names no source")],
})

export const { read, write, run } = activity(element)
