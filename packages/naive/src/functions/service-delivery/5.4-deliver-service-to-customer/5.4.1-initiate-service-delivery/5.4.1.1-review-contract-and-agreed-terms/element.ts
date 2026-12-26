import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_1 } from "../../../handles.ts";
import { ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";

// APQC PCF 8.0, element 20060, name: "Review contract and agreed terms"
// APQC PCF 8.0, element 20060, definition: "Meeting with the customer, partner, and/or supplier to review the terms of the solutions contract and agree on the terms set forth."
// Ours, printed from the slots below, name: "Review the agreement on what a customer will receive and pay"
// Ours, printed from the slots below, definition: "Review the agreement on what a customer will receive and pay, so that each side knows what it promised about what a customer will receive and pay, and can hold the other to it. Who is bound is stated by the customer contract record. What each side must do is stated by the customer contract record, the service level record and the obligation record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the customer contract record. Whether it is kept is seen from the service engagement record. What follows when it is not kept is stated by the customer contract record and the service level record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the customer contract, sales order, service level and obligation records. It is held to the decision rights record. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_1: Element = {
  id: "5.4.1.1", level: 4, parent: E5_4_1,
  pcf_id: 20060,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AgreementTemplate, { of: Contract, words: "what a customer will receive and pay" }, {
    parties: proposed({ record: Contract }, TEMPLATE_DRAFT),
    promises: proposed([{ record: Contract }, { record: ServiceLevel }, { record: Obligation }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: Contract }, TEMPLATE_DRAFT),
    kept: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    broken: proposed([{ record: Contract }, { record: ServiceLevel }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Contract, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
