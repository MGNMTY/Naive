import { defineElement, undef } from "../../../../model.ts"
import { activity } from "../../../../effect/activity.ts"

export const element = defineElement({
  id: "1.1.1.6",
  pcf: 10027,
  name: "Identify environmental factors",
  level: 4,
  parent: "1.1.1",
  origin: "apqc",
  writes: [
    { record: "1.1/trend-relationship", properties: ["relevance", "impact", "sources[]", "trend_version_at_entry"] },   // environmental trends (T02 closed),
  ],
  reads: [
    { record: "1.1/trend", properties: "*", coarse: true, evidence: "declared" },
    { record: "2.1/product-portfolio", properties: "*", coarse: true, evidence: "declared" },
    { record: "3.1/icp", properties: "*", coarse: true, evidence: "declared" },
    { record: "1.1/signals", properties: "*", coarse: true, evidence: "declared" },
  ],
  external: ["external-world", "founder"],
  undefinedReads: [],
})

export const { read, write, run } = activity(element)
