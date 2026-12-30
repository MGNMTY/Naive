import { E13_3_4_6 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../../metamodel/sources.ts";
import { Founder, QualityPlan } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";
import { Skill } from "../../../../../../records/types/skill.record.ts";

// APQC PCF 8.0, element 17509, name: "Assure independent EQMS management access to appropriate authority in the organization"
// APQC PCF 8.0, element 17509, definition: "Ensuring EQMS access to the person in charge of the quality management process. Establish who has the authority to manage the EQMS. Ensure access of EQMS to only the person(s) in authority."
// Ours, printed from the slots below, name: "Protect each role in an independent quality system"
// Ours, printed from the slots below, definition: "Protect each role in an independent quality system, so that every part of an independent quality system has one holder who knows it is theirs. What its holder answers for is stated by the quality plan record. What its holder may decide is stated by the decision rights record. What its holder must be able to do is stated by the skill record. Who holds it is stated by the quality plan record. Who oversees it is stated by the people record and the decision rights record. Who stands in is stated by nothing, because no record names who stands in for the person who runs the quality system. It starts when the metric reading record is written or the performance assessment record is written. It reads the quality characteristic and quality plan records. It is held to the decision rights record. The founder performs it."
export const e13_3_4_6_5: Element = {
  id: "13.3.4.6.5", level: 5, parent: E13_3_4_6,
  pcf_id: 17509,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("protect", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: QualityPlan, words: "an independent quality system" }, {
    does: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    may: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    needs: proposed({ record: Skill }, TEMPLATE_DRAFT),
    holder: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    reports_to: proposed([{ record: People }, { record: DecisionRights }], TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for the person who runs the quality system" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the design calls this a governance decision, and lists no such decision among the outputs of the quality management system"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: QualityCharacteristic, place: "inside" }, { record: QualityPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_3_4_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
