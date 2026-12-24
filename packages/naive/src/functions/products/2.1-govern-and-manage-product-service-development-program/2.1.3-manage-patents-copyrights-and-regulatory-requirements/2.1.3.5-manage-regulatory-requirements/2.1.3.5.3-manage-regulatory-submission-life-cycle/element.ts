import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_1_3_5 } from "../../../../handles.ts";
import { JurisdictionControl, ProductsAgent, RegisterObligationsRequest } from "../../../../../shared/owed.ts";
import { Filing } from "../../../../../../records/types/filing.record.ts";
import { IndustryAnatomy } from "../../../../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 12776, name: "Manage regulatory submission life cycle"
// APQC PCF 8.0, element 12776, definition: "Determine and follow the timely input and update of regulatory information by assessing reforms, regulatory policies, and guidelines."
// Ours, printed from the slots below, name: "Manage the process for getting a product approved by a public body"
// Ours, printed from the slots below, definition: "Manage the process for getting a product approved by a public body, so that getting a product approved by a public body comes out the same way each time, whoever does the work. What starts it is stated by the obligation record. What it takes in is stated by the product record. The steps are stated by the process record. The rules it is held to are stated by the obligation record and the industry anatomy record. What comes out is stated by the filing record. Whether it goes right is seen from the filing record. Who answers for it is stated by the obligation record. It starts when the product record is written. It reads the product, obligation and industry anatomy records. It is held to the jurisdiction record. The products agent performs it. It raises a request to register obligations."
export const e2_1_3_5_3: Element = {
  id: "2.1.3.5.3", level: 5, parent: E2_1_3_5,
  pcf_id: 12776,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Filing, words: "getting a product approved by a public body" }, {
    start: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    uses: proposed({ record: Product }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    result: proposed({ record: Filing }, TEMPLATE_DRAFT),
    watched: proposed({ record: Filing }, TEMPLATE_DRAFT),
    owner: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RegisterObligationsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: JurisdictionControl, source: E2_1_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
