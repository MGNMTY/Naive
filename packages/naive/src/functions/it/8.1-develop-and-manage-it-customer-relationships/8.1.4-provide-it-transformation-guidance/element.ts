import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_1, E8_1_2_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ItAgent, ItBusinessCaseDecision, ItLandscape, ItLandscapeComputation, TransformationRoadmapDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { ItCustomerNeed } from "../../../../records/types/it-customer-need.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { SystemTest } from "../../../../records/types/system-test.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Quote } from "../../../../records/types/quote.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const RequirementRaised = owed("requirement-raised", "trigger", "an event with no module yet", "a requirement is raised");
const OpportunityRaised = owed("opportunity-raised", "trigger", "an event with no module yet", "an opportunity is raised");

// APQC PCF 8.0, element 20623, name: "Provide IT transformation guidance"
// APQC PCF 8.0, element 20623, definition: "Understanding the necessity of IT transformation for the business. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Collect and analyze customer requirements. Identify opportunities and prioritize outcomes. Develop and support business case for transformation. Develop transformation plan and roadmap."
// Ours, printed from the slots below, name: "Guide the decision about which changes to IT to pay for"
// Ours, printed from the slots below, definition: "Guide the decision about which changes to IT to pay for, so that the choice about which changes to IT to pay for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT business case decision. What could be chosen is stated by the IT business case decision. The options are judged by the goal record and the requirement record. What is known about each option is stated by it landscape, which activity 8.1.2.2 computes, the spend register record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the IT business case decision and the transformation roadmap record. It starts when a requirement is raised or an opportunity is raised. It reads the requirement, service request, it landscape, budget, spend register, goal, project, configuration item and quote records. It is held to the decision rights record. The IT agent performs it. It writes the strategic initiative, it customer need, decision record, project, system test, research synthesis, request and ranking records. It records the IT business case decision. It compiles transformation roadmap."
export const e8_1_4: Element = {
  id: "8.1.4", level: 3, parent: E8_1,
  pcf_id: 20623,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.62), content: proposed("guide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ItBusinessCaseDecision, words: "which changes to IT to pay for" }, {
    question: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: Requirement }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ItLandscapeComputation, from: E8_1_2_2 }, { record: SpendRegister }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ItBusinessCaseDecision }, { record: TransformationRoadmapDocument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItBusinessCaseDecision, type: "stored", place: "inside" },
    { record: TransformationRoadmapDocument, type: "compiled", place: "inside" },
    { record: StrategicInitiative, type: "stored", place: "inside" },
    { record: ItCustomerNeed, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: SystemTest, type: "stored", place: "inside" },
    { record: ResearchSynthesis, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Project, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Quote, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RequirementRaised },
    { kind: "event", ref: OpportunityRaised },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
