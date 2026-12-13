import { defineElement, undef } from "../../../../model.ts"
import { activity } from "../../../../effect/activity.ts"

export const element = defineElement({
  id: "1.1.1.7",
  pcf: 10026,
  name: "Identify social and cultural changes",
  level: 4,
  parent: "1.1.1",
  origin: "apqc",
  writes: [
    { record: "1.1/trend-relationship", properties: ["relevance", "impact", "sources[]", "trend_version_at_entry"] },   // social-cultural trends (T02 closed),
  ],
  reads: [
    { record: "1.1/trend", properties: "*", coarse: true, evidence: "declared" },
    { record: "1.1.2/customer-needs", properties: ["needs[]", "pain"], evidence: "declared" },
    { record: "1.1/signals", properties: "*", coarse: true, evidence: "declared" },
    { record: "3.1/icp", properties: "*", coarse: true, evidence: "declared" },
  ],
  external: ["external-world"],
  undefinedReads: [],
})

export const { read, write, run } = activity(element)
