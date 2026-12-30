import { E8_2_1, E8_2_1_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItAlignmentComputation, TechnologyStrategyDecision, VenturePhaseControl } from "../../../../shared/owed.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20656, name: "Define and communicate digital transformation strategy"
// APQC PCF 8.0, element 20656, definition: "Defining the integration of digital technology into business operations and service delivery, and convey the strategy to different segments of business. It is always backed by continuous improvement followed by periodic review and change per requirement of the business."
// Ours, printed from the slots below, name: "Set and share the strategy for moving the business's work onto digital systems"
// Ours, printed from the slots below, definition: "Set and share the strategy for moving the business's work onto digital systems, so that the separate choices about moving the business's work onto digital systems pull the same way. The goal it serves is stated by the goal record and the strategic initiative record. What stands in the way is stated by the swot record and the constraints record. The approach chosen is stated by the technology strategy decision. What it chooses not to do is stated by the technology strategy decision. Why it should work is stated by the technology strategy decision. Whether it works is seen from it alignment, which activity 8.2.1.6 computes. It is settled, and changed, only by the decision rights record. It starts when a goal changes, a strategic initiative changes or the yearly review falls due. It reads the goal, strategic initiative, constraints and process records. It is held to the decision rights and venture phase records. The founder performs it. It writes the decision record, strategic initiative and request records. It records the technology strategy decision."
export const e8_2_1_3: Element = {
  id: "8.2.1.3", level: 4, parent: E8_2_1,
  pcf_id: 20656,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("set and share", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: TechnologyStrategyDecision, words: "moving the business's work onto digital systems" }, {
    end: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Swot }, { record: Constraints }], TEMPLATE_DRAFT),
    approach: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TechnologyStrategyDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: StrategicInitiative, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_2_1 },
    { ref: VenturePhaseControl, source: E8_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
