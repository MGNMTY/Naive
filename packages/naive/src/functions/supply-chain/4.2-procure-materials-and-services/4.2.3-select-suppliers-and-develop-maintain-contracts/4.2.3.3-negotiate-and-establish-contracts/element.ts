import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, OpenObligationsRequest, SourcingPolicyAndItsControlsControl, SupplierContract, SupplierPerformanceComputation } from "../../../../shared/owed.ts";
import { E4_2_3, E4_2_3_3, E4_2_5_2 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10290, name: "Negotiate and establish contracts"
// APQC PCF 8.0, element 10290, definition: "Legally binding suppliers with the company. Negotiate contracts individually with all the suppliers that include the promised material delivery, the delivery dates and duration, etc."
// Ours, printed from the slots below, name: "Negotiate the agreement on what an approved supplier delivers, when and at what price"
// Ours, printed from the slots below, definition: "Negotiate the agreement on what an approved supplier delivers, when and at what price, so that each side knows what it promised about what an approved supplier delivers, when and at what price, and can hold the other to it. Who is bound is stated by the supplier contract record. What each side must do is stated by the supplier contract record and a request to open obligations that activity 4.2.3.3 raises. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the supplier contract record. Whether it is kept is seen from supplier performance, which activity 4.2.5.2 computes. What follows when it is not kept is stated by the supplier contract record. It starts when the supplier record is written. It reads the supplier, procurement plan and budget records. It is held to the sourcing policy and its controls and decision rights records. The founder performs it. It writes the supplier contract record. It raises a request to open obligations."
export const e4_2_3_3: Element = {
  id: "4.2.3.3", level: 4, parent: E4_2_3,
  pcf_id: 10290,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AgreementTemplate, { of: Supplier, words: "what an approved supplier delivers, when and at what price" }, {
    parties: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    promises: proposed([{ record: SupplierContract }, { request: OpenObligationsRequest, raised_by: E4_2_3_3 }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    kept: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    broken: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupplierContract, type: "stored", place: "inside" },
    { record: OpenObligationsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SourcingPolicyAndItsControlsControl, source: E4_2_3 },
    { ref: DecisionRights, source: E4_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
