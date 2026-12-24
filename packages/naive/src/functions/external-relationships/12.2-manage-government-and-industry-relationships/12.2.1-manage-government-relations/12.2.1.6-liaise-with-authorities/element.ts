import { E12_2_1, E12_2_1_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { EventTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, RecordTheObligationRequest } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { AdvocacyPosition } from "../../../../../records/types/advocacy-position.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12874, name: "Liaise with authorities"
// APQC PCF 8.0, element 12874, definition: "Meeting with government heads and representatives."
// Ours, printed from the slots below, name: "Hold each event for direct talks with a public authority"
// Ours, printed from the slots below, definition: "Hold each event for direct talks with a public authority, so that the people direct talks with a public authority needs settle in one sitting what they could not settle apart. What it is for is stated by the meeting record. Who must be there is stated by the meeting record and the delegation record. When and where is stated by the meeting record. What is gone through is stated by the meeting record and the advocacy position record. What came out of it is stated by the meeting record and a request to record the obligation that activity 12.2.1.6 raises. It starts when the relationship record is written. It reads the relationship, obligation and advocacy position records. It is held to the delegation and publication policy records. The founder performs it. It writes the meeting record. It raises a request to record the obligation."
export const e12_2_1_6: Element = {
  id: "12.2.1.6", level: 4, parent: E12_2_1,
  pcf_id: 12874,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: Meeting, words: "direct talks with a public authority" }, {
    purpose: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    people: proposed([{ record: Meeting }, { record: Delegation }], TEMPLATE_DRAFT),
    when: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    agenda: proposed([{ record: Meeting }, { record: AdvocacyPosition }], TEMPLATE_DRAFT),
    outcome: proposed([{ record: Meeting }, { request: RecordTheObligationRequest, raised_by: E12_2_1_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Meeting, type: "stored", place: "inside" },
    { record: RecordTheObligationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: AdvocacyPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Delegation, source: E12_2_1 },
    { ref: PublicationPolicy, source: E12_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
