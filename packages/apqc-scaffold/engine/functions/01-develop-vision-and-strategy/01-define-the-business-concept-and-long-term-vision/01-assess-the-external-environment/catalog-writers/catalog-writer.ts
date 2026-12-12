import { defineElement } from "../../../../../model.ts"

// Naive's catalog writer. Not a customer activity: it maintains the shared, versioned catalog.
// Snapshot design (agreed Dec 12, 2026; closes R01): every company catalog property is written here.
export const element = defineElement({
  id: "naive.catalog-writer",
  pcf: null,
  name: "Naive catalog writer (Naive code, not a PCF element)",
  level: "platform",
  parent: null,
  origin: "platform",
  writes: [
    { record: "1.1/industry", properties: ["id", "rivalry", "supplier_power", "threat_of_substitutes", "buyer_power", "capital_intensity", "time_to_revenue_days", "clockspeed", "threat_of_entrants", "cost_of_error"] },
    { record: "1.1/industry-regulation", properties: ["id", "industry", "jurisdiction", "regulation"] },
    { record: "1.1/market", properties: ["id", "definition", "total_market_size", "sources[]"] },
    { record: "1.1/company", properties: ["id", "name", "domain", "last_checked", "products[]", "strategy.positioning", "strategy.go_to_market", "strategy.target_customer", "sources[]", "key_people[]"] },
    { record: "1.1/trend", properties: ["id", "category", "text", "geography", "true_on", "sources[]"] },
    { record: "1.1/demographic-segment", properties: ["id", "count", "query", "dataset_id", "source", "date"] },
    { record: "1.1/signals", properties: ["competitor", "first_seen", "last_seen", "rounds[]", "funding[]", "p_raise_90d", "launches[]", "prices[]", "hiring[]"] },
  ],
  reads: [],
  external: ["external-world"],
  undefinedReads: [],
})
