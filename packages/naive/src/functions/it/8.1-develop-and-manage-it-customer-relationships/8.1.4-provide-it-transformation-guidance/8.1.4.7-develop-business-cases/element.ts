import { E8_1_2_2, E8_1_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItBusinessCaseDecision, ItLandscape, ItLandscapeComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20629, name: "Develop business cases"
// APQC PCF 8.0, element 20629, definition: "Create a business case with value proposition indicating current situation, proposed solution, financial analysis, and measurable benefits to the IT customers."
// Ours, printed from the slots below, name: "Draft the decision about a single change to IT weighed against its cost"
// Ours, printed from the slots below, definition: "Draft the decision about a single change to IT weighed against its cost, so that the choice about a single change to IT weighed against its cost is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT business case decision. What could be chosen is stated by the IT business case decision. The options are judged by the goal record. What is known about each option is stated by the requirement record, it landscape, which activity 8.1.2.2 computes, the spend register record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the IT business case decision. It starts when a requirement is raised or an opportunity is raised. It reads the requirement, it landscape, budget, spend register, goal and decision record records. It is held to the decision rights record. The IT agent performs it. It writes the project, decision record and request records. It records the IT business case decision."
export const e8_1_4_7: Element = {
  id: "8.1.4.7", level: 4, parent: E8_1_4,
  pcf_id: 20629,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draft", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ItBusinessCaseDecision, words: "a single change to IT weighed against its cost" }, {
    question: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Requirement }, { computed: ItLandscapeComputation, from: E8_1_2_2 }, { record: SpendRegister }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItBusinessCaseDecision, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Goal, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
