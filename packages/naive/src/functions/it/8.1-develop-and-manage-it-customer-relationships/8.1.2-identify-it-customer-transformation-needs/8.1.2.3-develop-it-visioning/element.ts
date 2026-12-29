import { E8_1_2, E8_2_1_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { VisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItAlignmentComputation, ItLandscape, ItVisionDecision, VenturePhaseControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Vision } from "../../../../../records/types/vision.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20615, name: "Develop IT visioning"
// APQC PCF 8.0, element 20615, definition: "Developing goals to define IT vision. Define and document ideas, direction, and activities which enable information technology to reach these goals."
// Ours, printed from the slots below, name: "Set the vision of IT in the business"
// Ours, printed from the slots below, definition: "Set the vision of IT in the business, so that anyone who chooses for IT in the business can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the IT vision decision. The date it is meant for is stated by the IT vision decision. Why this end was chosen is stated by the goal record, the requirement record and the IT vision decision. How it is seen to come closer is it alignment, which activity 8.2.1.6 computes. It is settled, and changed, only by the decision rights record. It starts when the requirement record is written or the it landscape record is written. It reads the goal, requirement, it landscape, vision and configuration item records. It is held to the venture phase and decision rights records. The founder performs it. It writes the goal and request records. It records the IT vision decision."
export const e8_1_2_3: Element = {
  id: "8.1.2.3", level: 4, parent: E8_1_2,
  pcf_id: 20615,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(VisionTemplate, { of: ItVisionDecision, words: "IT in the business" }, {
    end_state: proposed({ decision: ItVisionDecision }, TEMPLATE_DRAFT),
    horizon: proposed({ decision: ItVisionDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Goal }, { record: Requirement }, { decision: ItVisionDecision }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItVisionDecision, type: "stored", place: "inside" },
    { record: Goal, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Vision, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: VenturePhaseControl, source: E8_1_2 },
    { ref: DecisionRights, source: E8_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to define IT vision", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
