import { E13_4_3, E13_4_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { WorkerTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan, EmploymentContract } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 11162, name: "Support transition to new roles or exit strategies for incumbents"
// APQC PCF 8.0, element 11162, definition: "Supporting the transition of personnel to new roles and the dismissal of any existing employees, necessitated for the desired change. Create an on-boarding process for seamlessly transitioning personnel to new roles. Offer orientation and training. Address any concerns. Create a structured procedure for the discharge of incumbents from their positions."
// Ours, printed from the slots below, name: "Support each worker in a job that a change moves or ends"
// Ours, printed from the slots below, definition: "Support each worker in a job that a change moves or ends, so that the right person does the work of a job that a change moves or ends, is treated fairly and knows where they stand. Who they are is stated by the people record. The stage they are at is stated by a request request that activity 13.4.3.3 raises. What work they do is stated by the team plan record and a request request that activity 13.4.3.3 raises. What they can do is stated by the skill record. What they are promised is stated by the employment contract record. What they want next is stated by nothing, because no record says what a person whose job changes wants next. It starts when the design in the change plan is accepted. It reads the organizational change and change plan records. It is held to the decision rights record. The capabilities agent performs it. It writes the decision record, project, organizational change and request records."
export const e13_4_3_3: Element = {
  id: "13.4.3.3", level: 4, parent: E13_4_3,
  pcf_id: 11162,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(WorkerTemplate, { of: People, words: "a job that a change moves or ends" }, {
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    stage: proposed({ request: Request, raised_by: E13_4_3_3 }, TEMPLATE_DRAFT),
    work: proposed([{ record: TeamPlan }, { request: Request, raised_by: E13_4_3_3 }], TEMPLATE_DRAFT),
    able: proposed({ record: Skill }, TEMPLATE_DRAFT),
    terms: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    wants: proposed({ none: "no record says what a person whose job changes wants next" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: OrganizationalChange, place: "inside" }, { record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
