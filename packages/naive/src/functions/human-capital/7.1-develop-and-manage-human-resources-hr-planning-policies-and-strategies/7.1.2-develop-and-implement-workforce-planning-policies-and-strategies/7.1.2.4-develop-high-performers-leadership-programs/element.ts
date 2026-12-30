import { E7_1_2, E7_5_1_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EngagementAndRetentionIndicatorsComputation, Founder, WorkforceProgramsDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { PeopleProgram } from "../../../../../records/types/people-program.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { PerformanceReview } from "../../../../../records/types/performance-review.record.ts";

// APQC PCF 8.0, element 16938, name: "Develop high performers/leadership programs"
// APQC PCF 8.0, element 16938, definition: "Creating a program that incorporates incentives and compensation put forth by the organization to recognize high performing workers and excellence in leadership."
// Ours, printed from the slots below, name: "Develop the program for recognizing top performers and leaders"
// Ours, printed from the slots below, definition: "Develop the program for recognizing top performers and leaders, so that the separate work on recognizing top performers and leaders adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the workforce programs decision. Who takes part is stated by the performance review record. The rules it runs by are stated by the workforce programs decision. The money it may use is stated by the budget record. Whether the benefit comes is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It is changed or ended only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the goal, people and budget records. It is held to the decision rights and delegation records. The founder performs it. It writes the people program record. It records the workforce programs decision."
export const e7_1_2_4: Element = {
  id: "7.1.2.4", level: 4, parent: E7_1_2,
  pcf_id: 16938,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: PerformanceReview, words: "recognizing top performers and leaders" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    members: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    rules: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkforceProgramsDecision, type: "stored", place: "inside" },
    { record: PeopleProgram, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2 },
    { ref: Delegation, source: E7_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to recognize high performing workers and excellence in leadership", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
