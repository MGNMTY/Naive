import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_7_6 } from "../../../it/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { LongTermStrategy, ObjectivePerformanceComputation, StrategyAgent, ValuePropositionAccepted } from "../../../shared/owed.ts";
import { E1_2, E1_2_6_3 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Exit } from "../../../../records/types/exit.record.ts";
import { FounderAgreement } from "../../../../records/types/founder-agreement.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Mission } from "../../../../records/types/mission.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { Swot } from "../../../../records/types/swot.record.ts";
import { ValueProposition } from "../../../../records/types/value-proposition.record.ts";

const StrategicPlanDocument = owed("strategic-plan", "document-kind", "a document kind with no module yet", "strategic plan");

// APQC PCF 8.0, element 10039, name: "Set/Develop long-term enterprise strategy"
// APQC PCF 8.0, element 10039, definition: "Developing a strategy for the achievement of business goals over the distant future. Adopt one of the strategic options for realizing its mission over the long term. Enlist senior management executives, comprising strategy and/or business unit personnel."
// Ours, printed from the slots below, name: "Set the strategy for the years ahead in every area of the business"
// Ours, printed from the slots below, definition: "Set the strategy for the years ahead in every area of the business, so that the separate choices about the years ahead in every area of the business pull the same way. The goal it serves is stated by the mission record and the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record and the exit record. What it chooses not to do is stated by the value proposition record and the exit record. Why it should work is stated by the value proposition record and the bet record. Whether it works is seen from objective performance, which activity 1.2.6.3 computes. It is settled, and changed, only by the founder agreement record and the decision rights record. It starts when the value proposition is accepted. It reads the value proposition, bet, mission, goal and ownership records. It is held to the founder agreement and decision rights records. The strategy agent performs it. It writes the long term strategy and exit records. It compiles strategic plan."
export const e1_2_3: Element = {
  id: "1.2.3", level: 3, parent: E1_2,
  pcf_id: 10039,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: LongTermStrategy, words: "the years ahead in every area of the business" }, {
    end: proposed([{ record: Mission }, { record: Goal }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed([{ record: LongTermStrategy }, { record: Exit }], TEMPLATE_DRAFT),
    gives_up: proposed([{ record: ValueProposition }, { record: Exit }], TEMPLATE_DRAFT),
    grounds: proposed([{ record: ValueProposition }, { record: Bet }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ObjectivePerformanceComputation, from: E1_2_6_3 }, TEMPLATE_DRAFT),
    settled_by: proposed([{ record: FounderAgreement }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: LongTermStrategy, type: "stored", place: "inside" },
    { record: Exit, type: "stored", place: "inside" },
    { record: StrategicPlanDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Ownership, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FounderAgreement, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ValuePropositionAccepted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E11_2_2,"kind":"control"},{"to":E8_7_6,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
