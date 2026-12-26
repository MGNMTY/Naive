import { E8_4_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SystemOfRecord } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";

// APQC PCF 8.0, element 20774, name: "Establish data ownership and stewardship responsibilities"
// APQC PCF 8.0, element 20774, definition: "Establishing entities responsible for data accuracy, integrity, and timeliness that can authorize or deny access to certain data. Develop data utilizing governance processes to ensure fitness of data elements."
// Ours, printed from the slots below, name: "Fill each role in looking after the business's records"
// Ours, printed from the slots below, definition: "Fill each role in looking after the business's records, so that every part of looking after the business's records has one holder who knows it is theirs. What its holder answers for is stated by the system of record. What its holder may decide is stated by the decision rights record. What its holder must be able to do is stated by nothing, because no record says what a person who looks after records must be able to do. Who holds it is stated by the system of record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no record names who stands in for a person who looks after records. It starts when the venture data model record is written. It reads the venture data model, system of record, knowledge sources and people records. It is held to the decision rights record. The founder performs it. It writes the system of record and knowledge sources records."
export const e8_4_2_4: Element = {
  id: "8.4.2.4", level: 4, parent: E8_4_2,
  pcf_id: 20774,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("fill", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: SystemOfRecord, words: "looking after the business's records" }, {
    does: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
    may: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    needs: proposed({ none: "no record says what a person who looks after records must be able to do" }, TEMPLATE_DRAFT),
    holder: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a person who looks after records" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SystemOfRecord, type: "stored", place: "inside" },
    { record: KnowledgeSources, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VentureDataModel, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure fitness of data elements", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
