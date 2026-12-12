import { defineElement, undef } from "../../../../../model.ts"

export const element = defineElement({
  id: "platform:signal-projector",
  pcf: null,
  name: "Signal projector (platform code, not a PCF element)",
  level: "platform",
  parent: null,
  origin: "platform",
  writes: [
  ],
  reads: [
    { record: "1.1/company", properties: ["id", "name", "domain", "last_checked", "products[]", "strategy.positioning", "strategy.go_to_market", "strategy.target_customer", "sources[]", "key_people[]"], fix: "F18", evidence: "declared" },
    { record: "1.1/company-relationship", properties: ["relationships[].role", "relationships[].status", "relationships[].dropped_reason", "relationships[].claims[]", "relationships[].strategy.target_customers[]", "relationships[].strategy.price_position"], fix: "F18", evidence: "declared" },
  ],
  external: [],
  undefinedReads: [undef("P11", "what the projector ingests besides competitor records: not described in the docs")],
})
