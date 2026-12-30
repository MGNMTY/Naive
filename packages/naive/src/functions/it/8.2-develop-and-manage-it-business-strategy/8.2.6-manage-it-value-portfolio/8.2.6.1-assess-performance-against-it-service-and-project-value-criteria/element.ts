import { E8_2_6, E8_2_6_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItPortfolioValue, ItPortfolioValueComputation, ItValueCriteriaDecision, PortfolioAdjustmentDecision } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20694, name: "Assess performance against IT service and project value criteria"
// APQC PCF 8.0, element 20694, definition: "Process of evaluating performance to collect and analyze IT services and projects. Ensure expected IT service and project value based on established criteria."
// Ours, printed from the slots below, name: "Make the assessment of the worth of each IT service and project beside what was expected of it"
// Ours, printed from the slots below, definition: "Make the assessment of the worth of each IT service and project beside what was expected of it, so that whether the worth of each IT service and project beside what was expected of it is good enough is known from evidence, and something is done about it. What is looked at is stated by the service record and the project record. It is held against the IT value criteria decision and the goal record. The evidence is stated by the project record and the service record. What was found is stated by it portfolio value, which activity 8.2.6.1 computes. Who judges is stated by nothing, because code works out the result from the criteria. What is done about it is stated by the portfolio adjustment decision. It starts when a period ends or a project closes. It reads the project, service and goal records. The IT agent performs it. It writes the ranking record. It computes it portfolio value."
export const e8_2_6_1: Element = {
  id: "8.2.6.1", level: 4, parent: E8_2_6,
  pcf_id: 20694,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the worth of each IT service and project beside what was expected of it" }, {
    of: proposed([{ record: Service }, { record: Project }], TEMPLATE_DRAFT),
    against: proposed([{ decision: ItValueCriteriaDecision }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Service }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItPortfolioValueComputation, from: E8_2_6_1 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works out the result from the criteria" }, TEMPLATE_DRAFT),
    next: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
