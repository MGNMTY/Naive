import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_3, E5_4_3_2, E5_4_3_4 } from "../../../handles.ts";
import { BillFinalAmountRequest, CloseSubcontractOrdersRequest, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 20082, name: "Manage service delivery completion"
// APQC PCF 8.0, element 20082, definition: "Ensuring that all aspects of the service delivery process are completed both internally and externally."
// Ours, printed from the slots below, name: "Manage the process for clearing every open item before a service is closed"
// Ours, printed from the slots below, definition: "Manage the process for clearing every open item before a service is closed, so that clearing every open item before a service is closed comes out the same way each time, whoever does the work. What starts it is stated by the service engagement record. What it takes in is stated by the service engagement record, a request to bill final amount that activity 5.4.3.2 raises and a request to close subcontract orders that activity 5.4.3.4 raises. The steps are stated by nothing, because no record lists the steps from the last accepted work to a closed service. The rules it is held to are stated by the decision rights record. What comes out is stated by the service engagement record. Whether it goes right is seen from the service engagement record. Who answers for it is stated by nothing, because no record names who answers for closing a service. It starts when the bill final amount request is raised or the close subcontract orders request is raised. It reads the service engagement, bill final amount and close subcontract orders records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_3_5: Element = {
  id: "5.4.3.5", level: 4, parent: E5_4_3,
  pcf_id: 20082,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: ServiceEngagement, words: "clearing every open item before a service is closed" }, {
    start: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ServiceEngagement }, { request: BillFinalAmountRequest, raised_by: E5_4_3_2 }, { request: CloseSubcontractOrdersRequest, raised_by: E5_4_3_4 }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record lists the steps from the last accepted work to a closed service" }, TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    watched: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for closing a service" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: BillFinalAmountRequest, place: "inside" },
    { record: CloseSubcontractOrdersRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
