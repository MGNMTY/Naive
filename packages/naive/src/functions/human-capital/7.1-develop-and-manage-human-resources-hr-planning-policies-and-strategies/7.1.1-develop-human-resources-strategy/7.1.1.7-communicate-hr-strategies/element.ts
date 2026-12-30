import { E7_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { EmployeeCommunication } from "../../../../../records/types/employee-communication.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10422, name: "Communicate HR strategies"
// APQC PCF 8.0, element 10422, definition: "Conveying the strategies of HR function to employees and management. Effectively explain the vision, plans, and anticipated benefits of the HR strategy to employees, as well as the public. Develop statements and messages that are easy to read, informative, and relevant to the audience."
// Ours, printed from the slots below, name: "Send the communication about the HR strategy"
// Ours, printed from the slots below, definition: "Send the communication about the HR strategy, so that the people the HR strategy matters to know what they need to know, in time to use it. Whom it is for is stated by the people record. What it says is stated by the team plan record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the employee communication record. What it changed is seen from nothing, because no reading says whether employees understood how they will be managed. It goes out only once approved by the publication policy record. It starts when the team plan record is written. It reads the team plan and people records. It is held to the decision rights, delegation and venture phase records. The founder performs it. It writes the employee communication record."
export const e7_1_1_7: Element = {
  id: "7.1.1.7", level: 4, parent: E7_1_1,
  pcf_id: 10422,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: TeamPlan, words: "the HR strategy" }, {
    audience: proposed({ record: People }, TEMPLATE_DRAFT),
    message: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    effect: proposed({ none: "no reading says whether employees understood how they will be managed" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: EmployeeCommunication, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
