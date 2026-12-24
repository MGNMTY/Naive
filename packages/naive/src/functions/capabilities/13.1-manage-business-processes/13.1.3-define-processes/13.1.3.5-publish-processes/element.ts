import { E13_1_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 16391, name: "Publish processes"
// APQC PCF 8.0, element 16391, definition: "Disclosing the information available on business processes. Ensure the availability of the information regarding the business processes to all process team members, business stakeholders, and process owners. Use BPM software, as well as business process diagrams and documents that help depict the required information."
// Ours, printed from the slots below, name: "Send out the communication about a new or changed process"
// Ours, printed from the slots below, definition: "Send out the communication about a new or changed process, so that the people a new or changed process matters to know what they need to know, in time to use it. Whom it is for is stated by the process record. What it says is stated by the process record. In whose name it is sent is stated by the process record. Where and when it reaches them is stated by nothing, because no record says where the people who run a process are told about it. What it changed is seen from the process record. It goes out only once approved by the decision rights record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process record. It is held to the decision rights record. The founder performs it. It writes the process record."
export const e13_1_3_5: Element = {
  id: "13.1.3.5", level: 4, parent: E13_1_3,
  pcf_id: 16391,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.37), content: proposed("send out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Process, words: "a new or changed process" }, {
    audience: proposed({ record: Process }, TEMPLATE_DRAFT),
    message: proposed({ record: Process }, TEMPLATE_DRAFT),
    sender: proposed({ record: Process }, TEMPLATE_DRAFT),
    channel: proposed({ none: "no record says where the people who run a process are told about it" }, TEMPLATE_DRAFT),
    effect: proposed({ record: Process }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Process, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
