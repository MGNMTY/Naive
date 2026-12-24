import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { EventTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, OrganizationalDesignDecision, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_5 } from "../../../handles.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10052, name: "Perform organization redesign workshops"
// APQC PCF 8.0, element 10052, definition: "Organizing workshop sessions to adopt organizational redesign. Communicate the organizational structure and mapping of responsibilities against job roles in order to facilitate an effective understanding among personnel. Use a collaborative process that may include participative workshop sessions."
// Ours, printed from the slots below, name: "Hold each event for redesigning the organization"
// Ours, printed from the slots below, definition: "Hold each event for redesigning the organization, so that the people redesigning the organization needs settle in one sitting what they could not settle apart. What it is for is stated by the meeting record and the long term strategy record. Who must be there is stated by the meeting record. When and where is stated by the meeting record. What is gone through is stated by the meeting record. What came out of it is stated by the meeting record and the organizational design decision. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan and long term strategy records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_4: Element = {
  id: "1.2.5.4", level: 4, parent: E1_2_5,
  pcf_id: 10052,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.47), content: proposed("hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: OrgUnit, words: "redesigning the organization" }, {
    purpose: proposed([{ record: Meeting }, { record: LongTermStrategy }], TEMPLATE_DRAFT),
    people: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    when: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    agenda: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    outcome: proposed([{ record: Meeting }, { decision: OrganizationalDesignDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("facilitate an effective understanding among personnel", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
