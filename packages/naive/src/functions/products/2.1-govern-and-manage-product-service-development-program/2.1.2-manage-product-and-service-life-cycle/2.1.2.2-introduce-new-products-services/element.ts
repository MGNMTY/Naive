import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProductTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_1_1, E2_1_2, E2_1_2_2 } from "../../../handles.ts";
import { LaunchRequest, ProductPerformanceComputation, ProductsAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 10077, name: "Introduce new products/services"
// APQC PCF 8.0, element 10077, definition: "Launching revamped product/service portfolio in to the market. Introduction in to the marketplace is done by deploying effective channels for marketing, sales, delivery, and after-sales servicing. Introduce new/revised solution offerings in a concerted effort. Coordinate a cross-functional effort."
// Ours, printed from the slots below, name: "Launch each product or service in a finished version"
// Ours, printed from the slots below, definition: "Launch each product or service in a finished version, so that the customers a finished version is for get what they pay for, and the business earns from it. Which customers it is for is stated by the product record. What it does for them is stated by the product capability record. What it is made of is stated by the version scope record. What it costs them is stated by the price list record. How it reaches them is stated by the software release record and a launch request that activity 2.1.2.2 raises. Whether it is being made, sold or withdrawn is stated by the product record and the product capability record. What it earns is seen from product performance, which activity 2.1.1.1 computes. It starts when a version is planned, a release is deployed or a product's review date falls due. It reads the version scope, product, product capability and software release records. It is held to the decision rights and publication policy records. The products agent performs it. It writes the product capability, product and version scope records. It raises a launch request."
export const e2_1_2_2: Element = {
  id: "2.1.2.2", level: 4, parent: E2_1_2,
  pcf_id: 10077,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("launch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProductTemplate, { of: VersionScope, words: "a finished version" }, {
    for: proposed({ record: Product }, TEMPLATE_DRAFT),
    benefit: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    made_of: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    price: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    delivered: proposed([{ record: SoftwareRelease }, { request: LaunchRequest, raised_by: E2_1_2_2 }], TEMPLATE_DRAFT),
    stage: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    earns: proposed({ computed: ProductPerformanceComputation, from: E2_1_1_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: Product, type: "stored", place: "inside" },
    { record: VersionScope, type: "stored", place: "inside" },
    { record: LaunchRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E2_1_2 },
    { ref: PublicationPolicy, source: E2_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
