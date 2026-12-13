import type { PointerRecord } from "../../../../model.ts"
import { undef } from "../../../../model.ts"

// Answer 7: 2.1.1/product-portfolio gains only dependencies[] (shape: shared-types.ts dependency). Answer 8 (F20): 3.2.1/offering
// holds only customer, need, category. The rest of PCF 2 and PCF 3 waits.
// Records outside the 1.1.1 schema that 1.1.1 elements read or write, one hop out. Pointers only: no property types, no instances.
export const pointers: readonly PointerRecord[] = [
  { id: "1.1/problem", name: "Problem (foundation/problem)", route: "foundation/problem", owner: "2.2", ownerStatus: "proposed", properties: "*", readBy: ["1.1.1.3"], writtenBy1_1_1: [] },
  { id: "3.1/icp", name: "Ideal customer profile (foundation/icp)", route: "foundation/icp", owner: "3.1", ownerStatus: "proposed", properties: "*", readBy: ["1.1.1.2", "1.1.1.3", "1.1.1.4", "1.1.1.5", "1.1.1.6", "1.1.1.7", "1.1.1.9"], writtenBy1_1_1: [] },
  { id: "11.2/regulatory-compliance", name: "Regulatory compliance (applicable requirements, position, controls)", route: "legal/obligations", owner: "11.2", ownerStatus: "inferred_from_definition", properties: ["procedures", "applicable_requirements[]", "regulatory_changes[]", "position_assessment", "controls[]", "monitoring_tests[]"], readBy: ["1.1.1.5"], writtenBy1_1_1: [] },
  { id: "12.4/ip-portfolio", name: "Intellectual property rights, rules and licensing", route: "relationships/ip", owner: "12.4", ownerStatus: "inferred_from_definition", properties: ["rights[]", "applications[]", "royalties[]", "misuse_findings[]", "rules", "licensing_terms", "license_options[]"], readBy: ["1.1.1.10"], writtenBy1_1_1: [] },
  { id: "2.1/product-portfolio", name: "Product list (today: product)", route: "product", owner: "2.1", ownerStatus: "decided", properties: ["performance-of-existing-products-services-against-market-opportunities", "alignment-of-product-service-concepts-with-business-strategy", "new-product-service-concepts", "cost-and-quality-targets", "development-timing-targets", "product-service-offering-modifications", "dependencies[]"], readBy: ["1.1.1.1", "1.1.1.10", "1.1.1.2", "1.1.1.3", "1.1.1.4", "1.1.1.5", "1.1.1.6", "1.1.1.8"], writtenBy1_1_1: [] },
  { id: "3.2/offering", name: "Our offering", route: undef("G08", "route is not named"), owner: "3.2", ownerStatus: "decided", properties: ["customer", "need", "category"], readBy: ["1.1.1.1"], writtenBy1_1_1: [] },
  { id: "1.1.2/customer-needs", name: "Customer needs, what the survey found", route: "strategy/customer-needs", owner: "1.1", ownerStatus: "proposed", properties: ["needs[]", "pain"], readBy: ["1.1.1.7"], writtenBy1_1_1: [] },
  { id: "platform/decisions", name: "Decisions", route: "decisions", owner: "platform", ownerStatus: "platform", properties: ["continue-or-stop", "strategy-or-constitution"], readBy: [], writtenBy1_1_1: [{"element": "1.1.1.3", "properties": ["continue-or-stop"]}, {"element": "1.1.1.9", "properties": ["strategy-or-constitution"]}] },
]
