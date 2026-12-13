import { defineElement, undef } from "../../../../model.ts"
import { activity } from "../../../../effect/activity.ts"

export const element = defineElement({
  id: "1.1.1.4",
  pcf: 10022,
  name: "Identify economic trends",
  level: 4,
  parent: "1.1.1",
  origin: "apqc",
  writes: [
    { record: "1.1/trend-relationship", properties: ["relevance", "impact", "sources[]", "trend_version_at_entry"] },   // economic trends (T02 closed),
  ],
  reads: [
    { record: "2.1/product-portfolio", properties: ["dependencies[]"], fix: "P13", evidence: "declared" },
    { record: "1.1/trend", properties: "*", coarse: true, evidence: "declared" },
    { record: "3.1/icp", properties: "*", coarse: true, evidence: "declared" },
    { record: "venture/venture-profile", properties: "*", coarse: true, evidence: "declared" },
  ],
  external: ["external-world"],
  undefinedReads: [],
})

export const { read, write, run } = activity(element)
