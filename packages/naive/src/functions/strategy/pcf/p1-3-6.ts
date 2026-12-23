// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_3, E1_2_7, E1_3, E1_3_4_3, E1_3_6, E1_3_7, E1_4_2 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ExecutionReviewComputation = owed("execution-review", "computation", "a computation with no module yet");
const InitiativePerformanceComputation = owed("initiative-performance", "computation", "a computation with no module yet");
const KeepChangeOrStopDecision = owed("keep-change-or-stop", "decision", "a decision kind with no module yet", "keep, change or stop");
const ExecutionReview = owed("execution-review", "record-type", "a derived record type with no module yet");
const InitiativePerformance = owed("initiative-performance", "record-type", "a derived record type with no module yet");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const InitiativeReviewDue = owed("initiative-review-due", "trigger", "a schedule with no module yet", "the review date on an initiative falls due");
const MeasureCrossedLine = owed("measure-crossed-line", "trigger", "an event with no module yet", "a measure crosses a line");

// APQC PCF 8.0, element 21422, name: "Review execution of strategic initiatives"
// APQC PCF 8.0, element 21422, definition: "Periodic review of initiatives based performance, conditions, and marketplace response."
// Ours, printed from the slots below, name: "Carry out the assessment of each strategic project under way"
// Ours, printed from the slots below, definition: "Carry out the assessment of each strategic project under way, so that whether each strategic project under way is good enough is known from evidence, and something is done about it. What is looked at is stated by the strategic initiative record. It is held against the strategic initiative record. The evidence is stated by initiative performance, which activity 1.3.4.3 computes and the bet record. What was found is stated by execution review, which process 1.3.6 computes. Who judges is stated by the decision rights record. What is done about it is stated by the keep, change or stop decision. It starts when the review date on an initiative falls due or a measure crosses a line. It reads the strategic initiative, initiative performance and bet records. The strategy agent performs it. It records the keep, change or stop decision. It computes execution review."
export const e1_3_6: Element = {
  id: "1.3.6", level: 3, parent: E1_3,
  pcf_id: 21422,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: StrategicInitiative, words: "each strategic project under way" }, {
    of: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    against: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: InitiativePerformanceComputation, from: E1_3_4_3 }, { record: Bet }], TEMPLATE_DRAFT),
    found: proposed({ computed: ExecutionReviewComputation, from: E1_3_6 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: KeepChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ExecutionReview, type: "computed", place: "inside", by: ExecutionReviewComputation },
    { record: KeepChangeOrStopDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: InitiativePerformance, place: "inside" },
    { record: Bet, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: InitiativeReviewDue },
    { kind: "event", ref: MeasureCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_3_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_4_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
