import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SupplierContract, SupplierPerformance, SupplierPerformanceComputation } from "../../../../shared/owed.ts";
import { E4_2_3, E4_2_5_2 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";

// APQC PCF 8.0, element 10291, name: "Manage contracts"
// APQC PCF 8.0, element 10291, definition: "Keeping contracts up-to-date with routine evaluation. Maintain order and discipline with the contracts in order to avoid any loss of information and mishaps."
// Ours, printed from the slots below, name: "Manage the agreement on supplies already under contract"
// Ours, printed from the slots below, definition: "Manage the agreement on supplies already under contract, so that each side knows what it promised about supplies already under contract, and can hold the other to it. Who is bound is stated by the supplier contract record. What each side must do is stated by the supplier contract record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the supplier contract record. Whether it is kept is seen from supplier performance, which activity 4.2.5.2 computes. What follows when it is not kept is stated by the supplier contract record. It starts when a plan names a need no approved supplier meets, a request names a need no approved supplier meets, a supplier contract nears its notice date, the review of distribution planning policies asks for a relationship or logistics governance asks for a relationship. It reads the supplier contract and supplier performance records. It is held to the decision rights record. The founder performs it. It writes the supplier contract record."
export const e4_2_3_4: Element = {
  id: "4.2.3.4", level: 4, parent: E4_2_3,
  pcf_id: 10291,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AgreementTemplate, { of: SupplierContract, words: "supplies already under contract" }, {
    parties: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    promises: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    kept: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    broken: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupplierContract, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupplierContract, place: "inside" },
    { record: SupplierPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("avoid any loss of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
