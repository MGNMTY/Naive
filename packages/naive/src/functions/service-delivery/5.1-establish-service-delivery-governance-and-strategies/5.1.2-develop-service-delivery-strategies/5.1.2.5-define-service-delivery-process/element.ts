import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_2, E5_3_4 } from "../../../handles.ts";
import { CustomerExperienceStrategy, ServiceDeliveryAgent, ServicePerformanceComputation, StakeholderProfile } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 20037, name: "Define service delivery process"
// APQC PCF 8.0, element 20037, definition: "Defanging policies and procedures that focus on meeting the needs and expectations of the customer within the working parameters of the organization."
// Ours, printed from the slots below, name: "Define the process for delivering a service"
// Ours, printed from the slots below, definition: "Define the process for delivering a service, so that delivering a service comes out the same way each time, whoever does the work. What starts it is stated by the customer contract record and the sales order record. What it takes in is stated by the service offer record. The steps are stated by the service offer record. The rules it is held to are stated by the service level record and the policy record. What comes out is stated by the service offer record. Whether it goes right is seen from service performance, which process 5.3.4 computes. Who answers for it is stated by nothing, because no record names who answers for the steps of a service. It starts when the service level record is written or the policy record is written. It reads the product, stakeholder profile, customer experience strategy, service level and policy records. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It writes the service offer record."
export const e5_1_2_5: Element = {
  id: "5.1.2.5", level: 4, parent: E5_1_2,
  pcf_id: 20037,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: ServiceOffer, words: "delivering a service" }, {
    start: proposed([{ record: Contract }, { record: SalesOrder }], TEMPLATE_DRAFT),
    uses: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    steps: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ServiceLevel }, { record: Policy }], TEMPLATE_DRAFT),
    result: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for the steps of a service" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceOffer, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
