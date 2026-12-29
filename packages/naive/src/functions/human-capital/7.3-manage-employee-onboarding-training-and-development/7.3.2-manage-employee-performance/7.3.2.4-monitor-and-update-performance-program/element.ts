import { E7_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, MeetingObligation } from "../../../../shared/owed.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { PerformanceReview } from "../../../../../records/types/performance-review.record.ts";

// APQC PCF 8.0, element 10481, name: "Monitor and update performance program"
// APQC PCF 8.0, element 10481, definition: "Assessing and revamping performance programs, including the instruments used to measure employee performance standards. Review and upgrade these performance programs to avoid any deprivations and ensure effectiveness."
// Ours, printed from the slots below, name: "Keep up the program for regular talks and reviews of people's work"
// Ours, printed from the slots below, definition: "Keep up the program for regular talks and reviews of people's work, so that the separate work on regular talks and reviews of people's work adds up to one lasting benefit. The benefit it serves is stated by the performance review record. The work it holds together is stated by the meeting obligation record. Who takes part is stated by the people record and the org unit record. The rules it runs by are stated by the meeting obligation record. The money it may use is stated by nothing, because no record sets the hours these talks may take. Whether the benefit comes is seen from the meeting record. It is changed or ended only by the delegation record. It starts when a period starts, a period ends or a one-on-one meeting falls due. It reads the people, org unit and meeting records. It is held to the delegation record. The human capital agent performs it. It writes the meeting obligation record."
export const e7_3_2_4: Element = {
  id: "7.3.2.4", level: 4, parent: E7_3_2,
  pcf_id: 10481,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: MeetingObligation, words: "regular talks and reviews of people's work" }, {
    benefit: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    work: proposed({ record: MeetingObligation }, TEMPLATE_DRAFT),
    members: proposed([{ record: People }, { record: OrgUnit }], TEMPLATE_DRAFT),
    rules: proposed({ record: MeetingObligation }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets the hours these talks may take" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    ends: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MeetingObligation, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: OrgUnit, place: "inside" },
    { record: Meeting, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E7_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
