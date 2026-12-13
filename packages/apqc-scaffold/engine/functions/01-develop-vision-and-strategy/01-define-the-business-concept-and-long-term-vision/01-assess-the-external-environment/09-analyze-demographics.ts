import { defineElement, undef } from "../../../../model.ts"
import { activity } from "../../../../effect/activity.ts"

export const element = defineElement({
  id: "1.1.1.9",
  pcf: 10025,
  name: "Analyze demographics",
  level: 4,
  parent: "1.1.1",
  origin: "apqc",
  writes: [
    { record: "1.1/market-analysis", properties: ["segments[]", "serviceable_market", "obtainable_market", "market_version_at_entry"] },
    { record: "1.1/segment-relationship", properties: ["icp", "why_targeted", "segment_version_at_entry"] },   // T04 closed: the targeted-segment relationship
    { record: "platform/decisions", properties: ["strategy-or-constitution"] },
  ],
  reads: [
    { record: "1.1/market", properties: "*", coarse: true, evidence: "declared" },
    { record: "1.1/demographic-segment", properties: "*", coarse: true, evidence: "declared" },
    { record: "3.1/icp", properties: "*", coarse: true, evidence: "declared" },
  ],
  external: ["external-world"],
  undefinedReads: [],
})

export const { read, write, run } = activity(element)
