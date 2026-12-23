import { E13_2_3_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Founder, PortfolioGovernanceDecision, PortfolioStrategyDecision, ProjectActivationDecision } from "../../../../../shared/owed.ts";
import { Budget } from "../../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 21454, name: "Prioritize and select projects for the portfolio"
// APQC PCF 8.0, element 21454, definition: "Stack ranking of projects in the portfolio based upon preestablished criteria."
// Ours, printed from the slots below, name: "Make the decision about which projects go ahead first"
// Ours, printed from the slots below, definition: "Make the decision about which projects go ahead first, so that the choice about which projects go ahead first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the project activation decision. What could be chosen is stated by the project record. The options are judged by the portfolio strategy decision and the portfolio governance decision. What is known about each option is stated by the project record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the project activation decision and the project record. It starts when the project record is written. It reads the project, goal, strategic initiative and budget records. It is held to the portfolio governance and decision rights records. The founder performs it. It records the project activation decision."
export const e13_2_3_1_6: Element = {
  id: "13.2.3.1.6", level: 5, parent: E13_2_3_1,
  pcf_id: 21454,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ProjectActivationDecision, words: "which projects go ahead first" }, {
    question: proposed({ decision: ProjectActivationDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: Project }, TEMPLATE_DRAFT),
    criteria: proposed([{ decision: PortfolioStrategyDecision }, { decision: PortfolioGovernanceDecision }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ProjectActivationDecision }, { record: Project }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectActivationDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PortfolioGovernanceDecision, source: E13_2_3_1 },
    { ref: DecisionRights, source: E13_2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
