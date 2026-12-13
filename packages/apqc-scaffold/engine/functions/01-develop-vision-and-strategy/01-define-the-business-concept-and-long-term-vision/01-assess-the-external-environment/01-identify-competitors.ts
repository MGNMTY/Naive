import { defineElement } from "../../../../model.ts"
import { activity } from "../../../../effect/activity.ts"

export const element = defineElement({
  id: "1.1.1.1",
  pcf: 19945,
  name: "Identify competitors",
  level: 4,
  parent: "1.1.1",
  origin: "apqc",
  writes: [
    { record: "1.1/company-relationship", properties: ["relationships[].against", "relationships[].role", "relationships[].status", "relationships[].dropped_reason", "relationships[].claims[]", "relationships[].strategy.target_customers[]", "relationships[].strategy.price_position", "relationships[].against_company_product", "relationships[].company_version_at_entry"] },
    { record: "1.1/comparison-dimensions", properties: ["dimensions[]"] },
  ],
  reads: [
    { record: "3.2/offering", properties: ["customer", "need", "category"], fix: "F20", evidence: "decided" },
    { record: "2.1/product-portfolio", properties: ["performance-of-existing-products-services-against-market-opportunities"], fix: "F1", evidence: "decided" },
    { record: "1.1/demographic-segment", properties: "*", coarse: true, evidence: "candidate" },
  ],
  external: ["external-world"],
  undefinedReads: [],
  docOnlyReads: [
    { record: "1.1/company-relationship", properties: ["relationships[].role", "relationships[].status", "relationships[].dropped_reason"], evidence: "doc:e2e", note: "the roster, known ids and dropped stubs (doc, 1.1.1.1 Where). merged.json has no such read (roots doc gap R9). The property list is my reading." },
    { record: "1.1/comparison-dimensions", properties: ["dimensions[]"], evidence: "doc:e2e", note: "the approved dimensions (doc, 1.1.1.1 Where). merged.json has no such read (roots doc gap R9)." },
  ],
})

export const { read, write, run } = activity(element)
