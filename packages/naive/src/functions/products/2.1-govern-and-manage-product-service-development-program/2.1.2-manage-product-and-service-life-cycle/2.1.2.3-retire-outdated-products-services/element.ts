import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_2, E2_1_2_3 } from "../../../handles.ts";
import { ContinueChangeOrStopDecision, ProductsAgent, RetireRequest } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10078, name: "Retire outdated products/services"
// APQC PCF 8.0, element 10078, definition: "Removing nonconforming products and services. Withdraw those products/services that do not conform to market realities and are not positioned to take advantage of prevailing opportunities. Coordinate with processing/delivery teams within the organization and key stakeholders in the supply chain. Create mechanisms for continued after-sales servicing, as well as deploy effective public relations efforts in order to preserve the image and goodwill of the organization through the process."
// Ours, printed from the slots below, name: "Run the process for taking an outdated product off sale"
// Ours, printed from the slots below, definition: "Run the process for taking an outdated product off sale, so that taking an outdated product off sale comes out the same way each time, whoever does the work. What starts it is stated by the continue, change or stop decision. What it takes in is stated by the product record, the product capability record and the relationship record. The steps are stated by the process record. The rules it is held to are stated by the decision rights record. What comes out is stated by the product record and a request to retire that activity 2.1.2.3 raises. Whether it goes right is seen from the support case record. Who answers for it is stated by the process record. It starts when a version is planned, a release is deployed or a product's review date falls due. It reads the product, product capability, continue, change or stop and relationship records. It is held to the decision rights record. The products agent performs it. It writes the product capability and product records. It raises a request to retire."
export const e2_1_2_3: Element = {
  id: "2.1.2.3", level: 4, parent: E2_1_2,
  pcf_id: 10078,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Product, words: "taking an outdated product off sale" }, {
    start: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Product }, { record: ProductCapability }, { record: Relationship }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed([{ record: Product }, { request: RetireRequest, raised_by: E2_1_2_3 }], TEMPLATE_DRAFT),
    watched: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: Product, type: "stored", place: "inside" },
    { record: RetireRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: ContinueChangeOrStopDecision, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("preserve the image", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
