import { E13_3_1_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CompetenceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityPlan } from "../../../../../shared/owed.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";
import { Skill } from "../../../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 17479, name: "Define required competencies"
// APQC PCF 8.0, element 17479, definition: "Defining the competencies required for developing quality controls. Define the required competencies including compliance management, audit management, and document control and document management."
// Ours, printed from the slots below, name: "Define each competence of the people who check quality"
// Ours, printed from the slots below, definition: "Define each competence of the people who check quality, so that the business knows what the people who check quality can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the skill record. The result it reaches is stated by the quality plan record. It has been shown by the skill record and the training record. What keeps others from copying it is stated by nothing, because checking quality is needed in every business and is not meant to set this one apart. It rests on the quality plan record, the people record and the training record. It is kept up by the training plan record. It starts when the quality plan record is written. It reads the quality characteristic, quality plan and process records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality characteristic record."
export const e13_3_1_3_4: Element = {
  id: "13.3.1.3.4", level: 5, parent: E13_3_1_3,
  pcf_id: 17479,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetenceTemplate, { of: QualityPlan, words: "the people who check quality" }, {
    holder: proposed({ record: Skill }, TEMPLATE_DRAFT),
    result: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Skill }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    hard_to_copy: proposed({ none: "checking quality is needed in every business and is not meant to set this one apart" }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: QualityPlan }, { record: People }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    upkeep: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityCharacteristic, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
