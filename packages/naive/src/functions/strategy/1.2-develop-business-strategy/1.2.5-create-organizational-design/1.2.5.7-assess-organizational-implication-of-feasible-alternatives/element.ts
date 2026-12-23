import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, OrganizationalDesignDecision, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_5 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10055, name: "Assess organizational implication of feasible alternatives"
// APQC PCF 8.0, element 10055, definition: "Probing the repercussions of all practicable organizational design options. Analyze the significance and impact of workable organizational structure options. Closely examine the long-term impact of these frameworks over the functioning of the organization."
// Ours, printed from the slots below, name: "Carry out the assessment of each other way the business could be organized"
// Ours, printed from the slots below, definition: "Carry out the assessment of each other way the business could be organized, so that whether each other way the business could be organized is good enough is known from evidence, and something is done about it. What is looked at is stated by the organizational design decision. It is held against the goal record and the long term strategy record. The evidence is stated by the team plan record. What was found is stated by the organizational design decision. Who judges is stated by the decision rights record. What is done about it is stated by the organizational design decision. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan, goal and long term strategy records. It is held to the decision rights record. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_7: Element = {
  id: "1.2.5.7", level: 4, parent: E1_2_5,
  pcf_id: 10055,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: OrganizationalDesignDecision, words: "each other way the business could be organized" }, {
    of: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: LongTermStrategy }], TEMPLATE_DRAFT),
    evidence: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    found: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
