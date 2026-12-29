import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ItAgent, PromoteConceptDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";

const TechnologyConceptNamed = owed("technology-concept-named", "trigger", "an event with no module yet", "the strategic intelligence on technology names a concept");
const TechnologyResearchReviewDue = owed("technology-research-review-due", "trigger", "a schedule with no module yet", "a technology research review falls due");

// APQC PCF 8.0, element 20699, name: "Define and manage technology innovation"
// APQC PCF 8.0, element 20699, definition: "Outline and manage the innovation of technology within the organization. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Research and understand emerging future technological concepts and capabilities. Plan for IT innovation investments. Plan and execute viable innovation projects."
// Ours, printed from the slots below, name: "Run the program for trying out new technology"
// Ours, printed from the slots below, definition: "Run the program for trying out new technology, so that the separate work on trying out new technology adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the project record and the bet record. Who takes part is stated by the project record. The rules it runs by are stated by the promote concept decision. The money it may use is stated by the project record and the budget record. Whether the benefit comes is seen from the promote concept decision. It is changed or ended only by the decision rights record. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the goal, bet, project, industry anatomy, constraints, policy and budget records. It is held to the decision rights record. The IT agent performs it. It writes the request, pre registration, configuration item, research synthesis, decision record, project and ranking records. It records the promote concept decision."
export const e8_2_7: Element = {
  id: "8.2.7", level: 3, parent: E8_2,
  pcf_id: 20699,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.68), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: PromoteConceptDecision, words: "trying out new technology" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed([{ record: Project }, { record: Bet }], TEMPLATE_DRAFT),
    members: proposed({ record: Project }, TEMPLATE_DRAFT),
    rules: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    progress: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PromoteConceptDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: PreRegistration, type: "stored", place: "inside" },
    { record: ConfigurationItem, type: "stored", place: "inside" },
    { record: ResearchSynthesis, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Project, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TechnologyConceptNamed },
    { kind: "schedule", ref: TechnologyResearchReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
