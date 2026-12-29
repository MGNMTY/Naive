import { E8_2_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, PromoteConceptDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";

// APQC PCF 8.0, element 20705, name: "Develop and plan IT investment projects"
// APQC PCF 8.0, element 20705, definition: "Develop and plan long-term allocation of funds for information technology endeavors to meet business goals."
// Ours, printed from the slots below, name: "Plan the project for bringing in a technology that proved itself"
// Ours, printed from the slots below, definition: "Plan the project for bringing in a technology that proved itself, so that bringing in a technology that proved itself is finished once, on time, for what was agreed. What it makes is stated by the promote concept decision. What is in it and out of it is stated by the promote concept decision. When it starts and ends is stated by the project record. The money and hours it may use are stated by the promote concept decision and the budget record. Who works on it is stated by the project record. What could stop it is stated by the promote concept decision. The result is accepted only by the decision rights record. It starts when the decision record record is written. It reads the promote concept, goal, project, decision record and budget records. It is held to the decision rights record. The IT agent performs it. It writes the project, request and ranking records. It records the promote concept decision."
export const e8_2_7_7: Element = {
  id: "8.2.7.7", level: 4, parent: E8_2_7,
  pcf_id: 20705,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.57), content: proposed("plan", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: PromoteConceptDecision, words: "bringing in a technology that proved itself" }, {
    result: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    scope: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed([{ decision: PromoteConceptDecision }, { record: Budget }], TEMPLATE_DRAFT),
    people: proposed({ record: Project }, TEMPLATE_DRAFT),
    risks: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PromoteConceptDecision, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PromoteConceptDecision, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Project, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
