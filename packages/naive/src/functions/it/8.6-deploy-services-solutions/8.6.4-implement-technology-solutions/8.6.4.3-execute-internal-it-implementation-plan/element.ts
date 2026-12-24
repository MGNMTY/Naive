import { E8_6_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20851, name: "Execute internal IT implementation plan"
// APQC PCF 8.0, element 20851, definition: "Executing IT implementation plan to make the IT services and solutions available for internal use."
// Ours, printed from the slots below, name: "Carry out the plan for connecting the outside systems an IT change brings in"
// Ours, printed from the slots below, definition: "Carry out the plan for connecting the outside systems an IT change brings in, so that those who work on connecting the outside systems an IT change brings in reach one result by a date, and each knows their part. The result it is meant to reach is stated by the connection record. The work that gets there is stated by the change request record. Who does each part is stated by the team plan record. By when each part is done is stated by the change request record. The money and hours it may use are stated by the spend register record. What it takes for granted is stated by nothing, because no record says what connecting a system takes for granted. Whether it is on course is seen from the connection record. It is approved only by the decision rights record. It starts when an approved change's window opens. It reads the change request and connection records. It is held to the decision rights record. The founder performs it. It writes the connection record."
export const e8_6_4_3: Element = {
  id: "8.6.4.3", level: 4, parent: E8_6_4,
  pcf_id: 20851,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.42), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Connection, words: "connecting the outside systems an IT change brings in" }, {
    result: proposed({ record: Connection }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what connecting a system takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Connection }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to make the IT services and solutions available for internal use", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
