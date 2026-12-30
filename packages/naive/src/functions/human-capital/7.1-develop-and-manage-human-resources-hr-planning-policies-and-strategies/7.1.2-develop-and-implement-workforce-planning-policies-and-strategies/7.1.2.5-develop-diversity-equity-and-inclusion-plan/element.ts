import { E7_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, WorkforceProgramsDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { InclusionPlan } from "../../../../../records/types/inclusion-plan.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

// APQC PCF 8.0, element 10427, name: "Develop diversity, equity, and inclusion plan"
// APQC PCF 8.0, element 10427, definition: "Creating and implementing the plan for ensuring a diverse work force. Develop and hire employees with varying characteristics including, but not limited to, religious and political beliefs, gender, ethnicity, education, socioeconomic background, sexual orientation, and geographic location."
// Ours, printed from the slots below, name: "Develop the plan for a diverse workforce that is treated fairly"
// Ours, printed from the slots below, definition: "Develop the plan for a diverse workforce that is treated fairly, so that those who work on a diverse workforce that is treated fairly reach one result by a date, and each knows their part. The result it is meant to reach is stated by the workforce programs decision. The work that gets there is stated by the workforce programs decision. Who does each part is stated by nothing, because no record says who does each part of the diversity plan. By when each part is done is stated by nothing, because no record gives the dates of the diversity plan. The money and hours it may use are stated by the budget record. What it takes for granted is stated by nothing, because no record says what the diversity plan takes for granted. Whether it is on course is seen from the job requisition record. It is approved only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the people and policy records. It is held to the decision rights and delegation records. The founder performs it. It writes the inclusion plan record. It records the workforce programs decision."
export const e7_1_2_5: Element = {
  id: "7.1.2.5", level: 4, parent: E7_1_2,
  pcf_id: 10427,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: WorkforceProgramsDecision, words: "a diverse workforce that is treated fairly" }, {
    result: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    work: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    who: proposed({ none: "no record says who does each part of the diversity plan" }, TEMPLATE_DRAFT),
    dates: proposed({ none: "no record gives the dates of the diversity plan" }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the diversity plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkforceProgramsDecision, type: "stored", place: "inside" },
    { record: InclusionPlan, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2 },
    { ref: Delegation, source: E7_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
