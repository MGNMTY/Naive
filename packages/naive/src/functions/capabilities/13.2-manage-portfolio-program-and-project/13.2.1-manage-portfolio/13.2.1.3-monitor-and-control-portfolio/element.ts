import { E13_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, PortfolioGovernanceDecision, PortfolioStrategyDecision, PortfolioViewDocument } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 16404, name: "Monitor and control portfolio"
// APQC PCF 8.0, element 16404, definition: "Overseeing and administering the business portfolio of the organization. Monitor all activities related to investments, holdings, products, businesses, and brands by effectively monitoring and supervising these activities."
// Ours, printed from the slots below, name: "Watch the performance of the whole set of running projects"
// Ours, printed from the slots below, definition: "Watch the performance of the whole set of running projects, so that where the whole set of running projects falls short is seen while there is still time to act. What was expected is stated by the goal record, the strategic initiative record and the portfolio strategy decision. What happened is stated by the project record and the money summary record. How far apart the two are is the portfolio view record. Why they differ is stated by nothing, because no record says why the projects as a whole fall short. What is done about it is stated by the project record. It starts when the portfolio strategy decision is taken or the portfolio governance decision is taken. It reads the project, strategic initiative, goal, budget, money summary, portfolio strategy and portfolio governance records. It is held to the decision rights and long term strategy records. The capabilities agent performs it. It writes the project and performance assessment records. It compiles portfolio view."
export const e13_2_1_3: Element = {
  id: "13.2.1.3", level: 4, parent: E13_2_1,
  pcf_id: 16404,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: PortfolioViewDocument, words: "the whole set of running projects" }, {
    expected: proposed([{ record: Goal }, { record: StrategicInitiative }, { decision: PortfolioStrategyDecision }], TEMPLATE_DRAFT),
    happened: proposed([{ record: Project }, { record: MoneySummary }], TEMPLATE_DRAFT),
    gap: proposed({ record: PortfolioViewDocument }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why the projects as a whole fall short" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: PortfolioViewDocument, type: "compiled", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: PortfolioStrategyDecision, place: "inside" },
    { record: PortfolioGovernanceDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
