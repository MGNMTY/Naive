// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_2, E1_2_4 } from "./handles.ts";
import { E10_1_4 } from "../../assets/pcf/handles.ts";
import { E9_6_1 } from "../../finance/pcf/handles.ts";
import { E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E3_5_2, E3_5_6, E3_5_7, E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_1, E4_3_2, E4_4_2 } from "../../supply-chain/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { AssessmentTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CrossFunctionalAlignmentComputation = owed("cross-functional-alignment", "computation", "a computation with no module yet");
const CrossFunctionalAlignment = owed("cross-functional-alignment", "record-type", "a derived record type with no module yet");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");
const RealignRequest = owed("realign", "request", "a request kind with no module yet", "realign");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const InitiativeChanged = owed("initiative-changed", "trigger", "an event with no module yet", "a strategic initiative changes");

// APQC PCF 8.0, element 10040, name: "Coordinate and align cross-functional and process strategies"
// APQC PCF 8.0, element 10040, definition: "Aligning the approach and method of individual units, departments, systems, and operations within the organization, in accordance with the larger strategic course adopted. Employ the organization's strategic path to guide the functions, divisions, and operations. Calibrate the plan and method of each functional area, as well as the processes therein, to Select the long-term business strategy [10039]."
// Ours, printed from the slots below, name: "Carry out the assessment of the fit between each function's goals and the strategy of the business"
// Ours, printed from the slots below, definition: "Carry out the assessment of the fit between each function's goals and the strategy of the business, so that whether the fit between each function's goals and the strategy of the business is good enough is known from evidence, and something is done about it. What is looked at is stated by the goal record and the strategic initiative record. It is held against the long term strategy record. The evidence is stated by the goal record and the strategic initiative record. What was found is stated by cross functional alignment, which process 1.2.4 computes. Who judges is stated by the decision rights record. What is done about it is stated by a request to realign that process 1.2.4 raises. It starts when a goal changes or a strategic initiative changes. It reads the goal, strategic initiative and long term strategy records. It is held to the decision rights record. The strategy agent performs it. It raises a request to realign. It computes cross functional alignment."
export const e1_2_4: Element = {
  id: "1.2.4", level: 3, parent: E1_2,
  pcf_id: 10040,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: LongTermStrategy, words: "the fit between each function's goals and the strategy of the business" }, {
    of: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    against: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    found: proposed({ computed: CrossFunctionalAlignmentComputation, from: E1_2_4 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ request: RealignRequest, raised_by: E1_2_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CrossFunctionalAlignment, type: "computed", place: "inside", by: CrossFunctionalAlignmentComputation },
    { record: RealignRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: InitiativeChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to guide the functions , divisions , and operations", DEFINITION_CUE, 0.75),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E4_4_2,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E9_6_1,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E4_3_1,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
