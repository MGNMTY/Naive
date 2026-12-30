import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_6, E13_6_7, E13_7_3 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4 } from "../../handles.ts";
import { BuySolutionPartRequest, FunctionSwitchControl, ProceedWithChangeDecision, ServiceDeliveryAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { CustomerRequirement } from "../../../../records/types/customer-requirement.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceSolution } from "../../../../records/types/service-solution.record.ts";

const DeliverableStartDue = owed("deliverable-start-due", "trigger", "a schedule with no module yet", "a deliverable of an active service engagement is due to start");
const ServiceEngagementChangeRaised = owed("service-engagement-change-raised", "trigger", "an event with no module yet", "a change to a service engagement is raised");

// APQC PCF 8.0, element 20069, name: "Execute service delivery"
// APQC PCF 8.0, element 20069, definition: "Carrying out service delivery to the customer by creating and deploying the necessary solution. Analyze need and create a solution. Validate the solution and make changes if needed. Obtain approval to build/buy solution and then deploy solution to customer."
// Ours, printed from the slots below, name: "Run the process for making and handing over each piece of agreed work"
// Ours, printed from the slots below, definition: "Run the process for making and handing over each piece of agreed work, so that making and handing over each piece of agreed work comes out the same way each time, whoever does the work. What starts it is stated by the service engagement record. What it takes in is stated by the service engagement record and the service offer record. The steps are stated by the service offer record. The rules it is held to are stated by the service engagement record and the proceed with change decision. What comes out is stated by the service engagement record. Whether it goes right is seen from the service engagement record. Who answers for it is stated by the service engagement record. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement, service offer, customer requirement and service solution records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement, customer requirement and service solution records. It records the proceed with change decision. It raises a request to buy solution part."
export const e5_4_2: Element = {
  id: "5.4.2", level: 3, parent: E5_4,
  pcf_id: 20069,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ServiceEngagement, words: "making and handing over each piece of agreed work" }, {
    start: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ServiceEngagement }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    steps: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ServiceEngagement }, { decision: ProceedWithChangeDecision }], TEMPLATE_DRAFT),
    result: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    watched: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: CustomerRequirement, type: "stored", place: "inside" },
    { record: ServiceSolution, type: "stored", place: "inside" },
    { record: ProceedWithChangeDecision, type: "stored", place: "inside" },
    { record: BuySolutionPartRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: CustomerRequirement, place: "inside" },
    { record: ServiceSolution, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: DeliverableStartDue },
    { kind: "event", ref: ServiceEngagementChangeRaised },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_7,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_6_6,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
