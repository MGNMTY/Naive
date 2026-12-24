import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InformRequest, StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_3_3, E1_3_3_2 } from "../../../handles.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 19981, name: "Communicate strategic initiatives to business units and stakeholders"
// APQC PCF 8.0, element 19981, definition: "Establishing procedures for communications within the organization which creates the road map for successful understanding of strategic initiatives for both business units and stakeholders (internal and external)."
// Ours, printed from the slots below, name: "Ask for the communication about the chosen strategic projects"
// Ours, printed from the slots below, definition: "Ask for the communication about the chosen strategic projects, so that the people the chosen strategic projects matters to know what they need to know, in time to use it. Whom it is for is stated by the stakeholder profile record and a request to inform that activity 1.3.3.2 raises. What it says is stated by the strategic initiative record. In whose name it is sent is stated by nothing, because no record says in whose name the choice is told. Where and when it reaches them is stated by the publication policy record. What it changed is seen from nothing, because nothing measures whether people know which projects were chosen. It goes out only once approved by the publication policy record. It starts when the strategic initiative record is written. It reads the strategic initiative record. It is held to the decision rights record. The strategy agent performs it. It raises a request to inform."
export const e1_3_3_2: Element = {
  id: "1.3.3.2", level: 4, parent: E1_3_3,
  pcf_id: 19981,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: StrategicInitiative, words: "the chosen strategic projects" }, {
    audience: proposed([{ record: StakeholderProfile }, { request: InformRequest, raised_by: E1_3_3_2 }], TEMPLATE_DRAFT),
    message: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name the choice is told" }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ none: "nothing measures whether people know which projects were chosen" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InformRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: StrategicInitiative, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
