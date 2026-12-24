import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CommunicateMissionRequest, StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_1 } from "../../../handles.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 10046, name: "Communicate mission"
// APQC PCF 8.0, element 10046, definition: "Developing and executing a communication strategy to convey the mission statement. Create a universal communication strategy and appropriate delivery channels, with the objective of leveraging the latter to execute the former. Convey the inherent message of the mission to all stakeholders, including employees, customers, and the public. Ensure collaboration between senior strategy personnel and the communications/marketing team."
// Ours, printed from the slots below, name: "Ask for the communication about the mission"
// Ours, printed from the slots below, definition: "Ask for the communication about the mission, so that the people the mission matters to know what they need to know, in time to use it. Whom it is for is stated by the stakeholder profile record. What it says is stated by the mission record. In whose name it is sent is stated by nothing, because no record says in whose name the mission is sent. Where and when it reaches them is stated by the publication policy record. What it changed is seen from nothing, because nothing measures whether people know the mission once they were told. It goes out only once approved by the publication policy record. It starts when the mission record is written. It reads the mission record. It is held to the decision rights record. The strategy agent performs it. It raises a request to communicate mission."
export const e1_2_1_3: Element = {
  id: "1.2.1.3", level: 4, parent: E1_2_1,
  pcf_id: 10046,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Mission, words: "the mission" }, {
    audience: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    message: proposed({ record: Mission }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name the mission is sent" }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ none: "nothing measures whether people know the mission once they were told" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CommunicateMissionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Mission, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
