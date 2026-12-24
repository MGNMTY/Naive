import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_3 } from "../../../handles.ts";
import { ProductsAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 19697, name: "Define product technical documentation management requirements"
// APQC PCF 8.0, element 19697, definition: "Defining sourcing and procurement requirements for new product technical documentation management. Make sourcing-based decisions that identify the capabilities that will be required in order to launch the new product. This documentation will be used to support the product following entry into service. It is compiled and managed in Manage product and process related data [12082], but the capability to manage and maintain this documentation must be defined and established."
// Ours, printed from the slots below, name: "Define each requirement of a product's technical documents"
// Ours, printed from the slots below, definition: "Define each requirement of a product's technical documents, so that whoever makes a product's technical documents, and whoever checks it, mean the same thing by done. What must hold is stated by the product record. Where it comes from is stated by the obligation record. What must meet it is stated by the product record. By when it must hold is stated by the version scope record. That it holds is shown by nothing, because no record says how a product's technical documents are checked. It is changed or dropped only by the decision rights record. It starts when a capability moves to building, a new dependency appears in IT's configuration items or the renewal of an intellectual property asset falls due. It reads the product, product capability and obligation records. It is held to the spdx licenses, decision rights and jurisdiction records. The products agent performs it. It writes the product record."
export const e2_1_3_4: Element = {
  id: "2.1.3.4", level: 4, parent: E2_1_3,
  pcf_id: 19697,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Product, words: "a product's technical documents" }, {
    must_hold: proposed({ record: Product }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Product }, TEMPLATE_DRAFT),
    due: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    check: proposed({ none: "no record says how a product's technical documents are checked" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
