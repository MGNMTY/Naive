import { E7_2_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { EventTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, NoContactDetailsInAnyRecordControl, StakeholderProfile } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";
import { RecruitingEvent } from "../../../../../records/types/recruiting-event.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10454, name: "Perform recruiting activities/events"
// APQC PCF 8.0, element 10454, definition: "Organizing and executing recruiting activities and events. Activities and events include on-campus hiring, refresher courses, information sessions, career fairs, etc. to increase the coverage of the sourcing in order to ensure that the most deserving and appropriate candidates are hired."
// Ours, printed from the slots below, name: "Hold each event for recruiting new people"
// Ours, printed from the slots below, definition: "Hold each event for recruiting new people, so that the people recruiting new people needs settle in one sitting what they could not settle apart. What it is for is stated by the job requisition record. Who must be there is stated by the stakeholder profile record. When and where is stated by the meeting record. What is gone through is stated by the meeting record. What came out of it is stated by the relationship record. It starts when the job requisition record is written. It reads the job requisition, stakeholder profile and marketing brand records. It is held to the publication policy record and the rule that no record holds contact details. The human capital agent performs it. It writes the recruiting event record."
export const e7_2_2_2: Element = {
  id: "7.2.2.2", level: 4, parent: E7_2_2,
  pcf_id: 10454,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: Relationship, words: "recruiting new people" }, {
    purpose: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    people: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    when: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    agenda: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    outcome: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: RecruitingEvent, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E7_2_2 },
    { ref: NoContactDetailsInAnyRecordControl, source: E7_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
