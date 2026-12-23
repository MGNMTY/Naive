import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, OrganizationalDesignDecision, StrategyAgent, TeamPlanRequest } from "../../../../shared/owed.ts";
import { E1_2_5, E1_2_5_8 } from "../../../handles.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10049, name: "Evaluate breadth and depth of organizational structure"
// APQC PCF 8.0, element 10049, definition: "Evaluating the structural makeup of the organization, including pertinent features of and associated synergies among constituent elements. Examine the organization's architectural framework, paying close attention to the individual elements, the relations among them, and the conjoint and co-acting forces therein. Analyze functions and processes, as well as work-related positions. Scrutinize various relevant characteristics associated with each of them, depending upon the scale, scope, and type of organization."
// Ours, printed from the slots below, name: "Carry out the assessment of the number of groups and levels in the business"
// Ours, printed from the slots below, definition: "Carry out the assessment of the number of groups and levels in the business, so that whether the number of groups and levels in the business is good enough is known from evidence, and something is done about it. What is looked at is stated by the org unit record and the team plan record. It is held against the long term strategy record. The evidence is stated by the team plan record. What was found is stated by the organizational design decision. Who judges is stated by the role record. What is done about it is stated by a team plan request that activity 1.2.5.8 raises. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan and long term strategy records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_1: Element = {
  id: "1.2.5.1", level: 4, parent: E1_2_5,
  pcf_id: 10049,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: OrgUnit, words: "the number of groups and levels in the business" }, {
    of: proposed([{ record: OrgUnit }, { record: TeamPlan }], TEMPLATE_DRAFT),
    against: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    found: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ request: TeamPlanRequest, raised_by: E1_2_5_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
