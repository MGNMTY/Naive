import { E13_4_2, E13_4_2_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompensationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan, CompensationPlan, TrainingAndRolesRequest } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PeopleProgram } from "../../../../../records/types/people-program.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11156, name: "Develop rewards/incentives plan"
// APQC PCF 8.0, element 11156, definition: "Creating and designing the plan for rewarding the employees exhibiting the desired behavior. Specify rewards in recognition of service, effort, or achievement regarding the change, including bonuses, compensation, stock options, profit sharing, vacations, and flexible time."
// Ours, printed from the slots below, name: "Plan the compensation for taking up a change"
// Ours, printed from the slots below, definition: "Plan the compensation for taking up a change, so that people are paid fairly and on time for taking up a change, in a way the business can afford. Who receives it is stated by the change plan record. What is given, and how much, is stated by the request record that activity 13.4.2.6 writes. What earns it is stated by the change plan record. The rule that sets it is stated by the compensation plan record. When it is given is stated by nothing, because no record says when a reward for taking up a change is given. It is approved only by the decision rights record. It starts when the organizational change record is written. It reads the organizational change, change plan and budget records. It is held to the decision rights record. The capabilities agent performs it. It writes the decision record, process, request and people program records."
export const e13_4_2_6: Element = {
  id: "13.4.2.6", level: 4, parent: E13_4_2,
  pcf_id: 11156,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("plan", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: TrainingAndRolesRequest, words: "taking up a change" }, {
    who: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    what: proposed({ record: Request, writer: E13_4_2_6 }, TEMPLATE_DRAFT),
    for: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when a reward for taking up a change is given" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: PeopleProgram, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
