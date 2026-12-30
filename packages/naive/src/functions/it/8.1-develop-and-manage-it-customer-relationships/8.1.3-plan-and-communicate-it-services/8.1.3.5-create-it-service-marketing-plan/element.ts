import { E8_1_3, E8_1_3_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CommunicateItServicesRequest, ItAgent, ItServiceCatalogDocument } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { EmployeeCommunication } from "../../../../../records/types/employee-communication.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20622, name: "Create IT service marketing plan"
// APQC PCF 8.0, element 20622, definition: "Creating a marketing strategy for IT offerings to customers. Plan processes for making budgets; identifying and developing media; and managing marketing content and promotional activities."
// Ours, printed from the slots below, name: "Make the plan for telling the team about the IT services"
// Ours, printed from the slots below, definition: "Make the plan for telling the team about the IT services, so that those who work on telling the team about the IT services reach one result by a date, and each knows their part. The result it is meant to reach is stated by a request to communicate IT services that activity 8.1.3.5 raises. The work that gets there is stated by a request to communicate IT services that activity 8.1.3.5 raises. Who does each part is stated by the team plan record. By when each part is done is stated by a request to communicate IT services that activity 8.1.3.5 raises. The money and hours it may use are stated by nothing, because no record sets money aside for telling the team. What it takes for granted is stated by nothing, because no record says which ways of reaching the team are really read. Whether it is on course is seen from nothing, because no record says who has read the message. It is approved only by the decision rights record. It starts when the IT service catalog record is written. It reads the IT service catalog and team plan records. It is held to the publication policy record. The IT agent performs it. It writes the employee communication record. It raises a request to communicate IT services."
export const e8_1_3_5: Element = {
  id: "8.1.3.5", level: 4, parent: E8_1_3,
  pcf_id: 20622,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: CommunicateItServicesRequest, words: "telling the team about the IT services" }, {
    result: proposed({ request: CommunicateItServicesRequest, raised_by: E8_1_3_5 }, TEMPLATE_DRAFT),
    work: proposed({ request: CommunicateItServicesRequest, raised_by: E8_1_3_5 }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ request: CommunicateItServicesRequest, raised_by: E8_1_3_5 }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets money aside for telling the team" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says which ways of reaching the team are really read" }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no record says who has read the message" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CommunicateItServicesRequest, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServiceCatalogDocument, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
