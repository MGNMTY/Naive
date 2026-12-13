import { defineElement, undef } from "../../../../model.ts"
import { activity } from "../../../../effect/activity.ts"

export const element = defineElement({
  id: "1.1.1.5",
  pcf: 10023,
  name: "Identify political and regulatory factors",
  level: 4,
  parent: "1.1.1",
  origin: "apqc",
  writes: [
    { record: "1.1/trend-relationship", properties: ["relevance", "impact", "sources[]", "trend_version_at_entry"] },   // political-regulatory trends (T02 closed),
  ],
  reads: [
    { record: "1.1/trend", properties: "*", coarse: true, evidence: "declared" },
    { record: "3.1/icp", properties: "*", coarse: true, evidence: "declared" },
    { record: "2.1/product-portfolio", properties: ["performance-of-existing-products-services-against-market-opportunities"], fix: "F11", evidence: "declared" },
    { record: "venture/venture-profile", properties: "*", coarse: true, evidence: "declared" },
    { record: "1.1/jurisdictions", properties: ["jurisdictions[]"], evidence: "declared" },
    { record: "1.1/industry-regulation", properties: ["regulation"], fix: "F12", evidence: "declared" },
    { record: "11.2/regulatory-compliance", properties: ["procedures", "applicable_requirements[]", "regulatory_changes[]", "position_assessment", "controls[]", "monitoring_tests[]"], coarse: true, aliasedFrom: "UNDEFINED/obligation", evidence: "declared" },
  ],
  external: ["external-world"],
  undefinedReads: [],
})

export const { read, write, run } = activity(element)
