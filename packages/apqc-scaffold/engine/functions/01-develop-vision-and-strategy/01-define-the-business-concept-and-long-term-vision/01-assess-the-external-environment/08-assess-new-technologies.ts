import { defineElement, undef } from "../../../../model.ts"

export const element = defineElement({
  id: "1.1.1.8",
  pcf: 10024,
  name: "Assess new technologies",
  level: 4,
  parent: "1.1.1",
  origin: "apqc",
  writes: [
    { record: "1.1/trend-relationship", properties: ["relevance", "impact", "sources[]", "trend_version_at_entry"] },   // technology trends (T02 closed),
  ],
  reads: [
    { record: "2.1/product-portfolio", properties: ["dependencies[]"], fix: "P13", evidence: "declared" },
    { record: "1.1/trend", properties: "*", coarse: true, evidence: "declared" },
    { record: "1.1/industry", properties: ["clockspeed"], version: "earlier", fix: "F13", evidence: "declared" },
    { record: "platform/decisions", properties: ["strategy-or-constitution"], fix: "F14", evidence: "declared" },
  ],
  external: ["external-world", "founder"],
  undefinedReads: [],
})
