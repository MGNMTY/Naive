import { E13_4_2, E13_4_2_9, E13_4_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangeAdoptionComputation, ChangePlan } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11153, name: "Develop change management plans"
// APQC PCF 8.0, element 11153, definition: "Creating a detailed structure summary for the purposes of managing the change. Demonstrate the reasons for the change. Define the type and scope of change. Form a change management team. Create a communication plan."
// Ours, printed from the slots below, name: "Write the plan for carrying people through a change"
// Ours, printed from the slots below, definition: "Write the plan for carrying people through a change, so that those who work on carrying people through a change reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change plan record. The work that gets there is stated by the change plan record. Who does each part is stated by the change plan record. By when each part is done is stated by the change plan record. The money and hours it may use are stated by a request request that activity 13.4.2.9 raises. What it takes for granted is stated by the change plan record. Whether it is on course is seen from change adoption, which activity 13.4.3.4 computes. It is approved only by the decision rights record. It starts when the change plan is accepted. It reads the organizational change, change plan and project records. It is held to the decision rights record. The capabilities agent performs it. It writes the organizational change, project, project stakeholder register and request records."
export const e13_4_2_2: Element = {
  id: "13.4.2.2", level: 4, parent: E13_4_2,
  pcf_id: 11153,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangePlan, words: "carrying people through a change" }, {
    result: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    cost: proposed({ request: Request, raised_by: E13_4_2_9 }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
