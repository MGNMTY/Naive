import { E12_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { EventTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { EngagementProgram } from "../../../../../records/types/engagement-program.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12878, name: "Plan and manage meetings"
// APQC PCF 8.0, element 12878, definition: "Ensuring regular interaction between business entity and quasi-government bodies in order to maintain established relationships. Collect and record meeting data for further analysis and use."
// Ours, printed from the slots below, name: "Plan and hold each event for regular contact with an agency"
// Ours, printed from the slots below, definition: "Plan and hold each event for regular contact with an agency, so that the people regular contact with an agency needs settle in one sitting what they could not settle apart. What it is for is stated by the meeting record. Who must be there is stated by the meeting record and the relationship record. When and where is stated by the engagement program record and the meeting record. What is gone through is stated by the meeting record. What came out of it is stated by the meeting record. It starts when the relationship record is written. It reads the relationship record. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the meeting and engagement program records."
export const e12_2_2_4: Element = {
  id: "12.2.2.4", level: 4, parent: E12_2_2,
  pcf_id: 12878,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("plan and hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: Meeting, words: "regular contact with an agency" }, {
    purpose: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    people: proposed([{ record: Meeting }, { record: Relationship }], TEMPLATE_DRAFT),
    when: proposed([{ record: EngagementProgram }, { record: Meeting }], TEMPLATE_DRAFT),
    agenda: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    outcome: proposed({ record: Meeting }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Meeting, type: "stored", place: "inside" },
    { record: EngagementProgram, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("maintain established relationships", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
