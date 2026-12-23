import { E7_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

// APQC PCF 8.0, element 10516, name: "Develop and implement employee outplacement"
// APQC PCF 8.0, element 10516, definition: "Helping former employees transition to new jobs or to re-orient themselves in the job market. Deliver help through one-on-one sessions or in a group format. Provide guidance in career evaluation, resume writing, interview preparation, developing networks, and job searching."
// Ours, printed from the slots below, name: "Develop and run the program for helping people who leave find new work"
// Ours, printed from the slots below, definition: "Develop and run the program for helping people who leave find new work, so that the separate work on helping people who leave find new work adds up to one lasting benefit. The benefit it serves is stated by nothing, because no record says what this help is meant to achieve. The work it holds together is stated by nothing, because the help is given in person and not written down. Who takes part is stated by the people record. The rules it runs by are stated by nothing, because the rules for this help are not written down yet. The money it may use is stated by nothing, because no record sets money aside for this help. Whether the benefit comes is seen from nothing, because no reading says whether those who left found new work. It is changed or ended only by the decision rights record. It starts when the people record is written. It reads the people record. It is held to the decision rights and delegation records. The founder performs it."
export const e7_6_2_4: Element = {
  id: "7.6.2.4", level: 4, parent: E7_6_2,
  pcf_id: 10516,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("develop and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: People, words: "helping people who leave find new work" }, {
    benefit: proposed({ none: "no record says what this help is meant to achieve" }, TEMPLATE_DRAFT),
    work: proposed({ none: "the help is given in person and not written down" }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ none: "the rules for this help are not written down yet" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets money aside for this help" }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no reading says whether those who left found new work" }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("outplacement help is said by a person and keeps no record"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: People, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
