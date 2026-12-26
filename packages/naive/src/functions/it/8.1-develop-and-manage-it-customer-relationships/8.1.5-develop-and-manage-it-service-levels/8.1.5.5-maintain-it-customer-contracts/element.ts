import { E8_1_5, E8_1_5_5, E8_1_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContractRequest, ItAgent, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 20637, name: "Maintain IT customer contracts"
// APQC PCF 8.0, element 20637, definition: "Maintaining and documenting commitment of service to staff for information technology contracts including providing software or hardware solution through communication channels like phone, email, and on-site services."
// Ours, printed from the slots below, name: "Ask for the agreement on what an outside supplier promises for an IT service"
// Ours, printed from the slots below, definition: "Ask for the agreement on what an outside supplier promises for an IT service, so that each side knows what it promised about what an outside supplier promises for an IT service, and can hold the other to it. Who is bound is stated by the contract record and the supplier record. What each side must do is stated by the contract record and a contract request that activity 8.1.5.5 raises. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the contract record. Whether it is kept is seen from it service performance, which activity 8.1.7.1 computes. What follows when it is not kept is stated by the contract record. It starts when the service record is written or the it service level record is written. It reads the service, it service level, supplier, obligation and contract records. It is held to the decision rights record. The IT agent performs it. It writes the contract record. It raises a contract request."
export const e8_1_5_5: Element = {
  id: "8.1.5.5", level: 4, parent: E8_1_5,
  pcf_id: 20637,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: Contract, words: "what an outside supplier promises for an IT service" }, {
    parties: proposed([{ record: Contract }, { record: Supplier }], TEMPLATE_DRAFT),
    promises: proposed([{ record: Contract }, { request: ContractRequest, raised_by: E8_1_5_5 }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: Contract }, TEMPLATE_DRAFT),
    kept: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    broken: proposed({ record: Contract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContractRequest, type: "stored", place: "inside" },
    { record: Contract, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Contract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
