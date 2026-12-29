import { E8_6 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ImplementationCommunicationsDocument, ItAgent, TrainingRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { EmployeeCommunication } from "../../../../records/types/employee-communication.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { SystemTest } from "../../../../records/types/system-test.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ChangeRaised = owed("change-raised", "trigger", "an event with no module yet", "a change is raised");

// APQC PCF 8.0, element 20832, name: "Plan service and solution implementation"
// APQC PCF 8.0, element 20832, definition: "Strategizing and executing changes in IT solutions and services. Create a plan for deploying the changes. Communicate with stakeholders about the changes. Administer and implement the changes. Train the resources who will be affected by these changes. Install changes and verify their effect."
// Ours, printed from the slots below, name: "Make the plan for putting one IT change into use"
// Ours, printed from the slots below, definition: "Make the plan for putting one IT change into use, so that those who work on putting one IT change into use reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change request record. The work that gets there is stated by the change request record. Who does each part is stated by the team plan record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because a change request holds a window and no money or hours. What it takes for granted is stated by the configuration item record. Whether it is on course is seen from the change request record. It is approved only by the delegation record. It starts when a change is raised. It reads the product, team plan, configuration item, service and skill records. The IT agent performs it. It writes the change request, system test, training plan, request and employee communication records. It raises a training request. It compiles implementation communications."
export const e8_6_2: Element = {
  id: "8.6.2", level: 3, parent: E8_6,
  pcf_id: 20832,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangeRequest, words: "putting one IT change into use" }, {
    result: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a change request holds a window and no money or hours" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    progress: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: ImplementationCommunicationsDocument, type: "compiled", place: "inside" },
    { record: SystemTest, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
    { record: Skill, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ChangeRaised }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
