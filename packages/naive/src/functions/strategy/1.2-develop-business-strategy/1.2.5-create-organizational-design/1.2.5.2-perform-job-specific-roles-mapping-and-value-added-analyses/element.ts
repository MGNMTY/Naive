import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { OrganizationalDesignDecision, StrategyAgent, TeamPlanRequest } from "../../../../shared/owed.ts";
import { E1_2_5, E1_2_5_8 } from "../../../handles.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { ValidationTeam } from "../../../../../records/types/validation-team.record.ts";

// APQC PCF 8.0, element 10050, name: "Perform job-specific roles mapping and value-added analyses"
// APQC PCF 8.0, element 10050, definition: "Appraising job-specific roles within the organizational chart and their hierarchical architecture. Analyze a map of work-related roles within the organizational structure. Examine the value added by the positions associated with jobs to be performed and how they stack up within the organization's operations."
// Ours, printed from the slots below, name: "Carry out the assessment of what each role does and the value it adds"
// Ours, printed from the slots below, definition: "Carry out the assessment of what each role does and the value it adds, so that whether what each role does and the value it adds is good enough is known from evidence, and something is done about it. What is looked at is stated by the team plan record. It is held against the goal record. The evidence is stated by the team plan record and the validation team record. What was found is stated by the organizational design decision. Who judges is stated by the role record. What is done about it is stated by a team plan request that activity 1.2.5.8 raises. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan, validation team and goal records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_2: Element = {
  id: "1.2.5.2", level: 4, parent: E1_2_5,
  pcf_id: 10050,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TeamPlan, words: "what each role does and the value it adds" }, {
    of: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: TeamPlan }, { record: ValidationTeam }], TEMPLATE_DRAFT),
    found: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ request: TeamPlanRequest, raised_by: E1_2_5_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: ValidationTeam, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
