import { E8_7_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EscalationDecision, ItAgent } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 20926, name: "Escalate IT requests"
// APQC PCF 8.0, element 20926, definition: "Follow processes and procedures to escalate IT requests to required levels for resolution or effective decision making when necessary."
// Ours, printed from the slots below, name: "Pass up each request for IT help that the first helper cannot settle"
// Ours, printed from the slots below, definition: "Pass up each request for IT help that the first helper cannot settle, so that whoever asks for IT help that the first helper cannot settle gets a fair answer in time. Who asks is stated by the service request record and the people record. What is asked is stated by the service request record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the escalation decision. By when it is answered is stated by the support policy record. The answer, and why, is stated by the service request record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the service request, support policy and people records. The IT agent performs it. It writes the service request record."
export const e8_7_8_4: Element = {
  id: "8.7.8.4", level: 4, parent: E8_7_8,
  pcf_id: 20926,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("pass up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "IT help that the first helper cannot settle" }, {
    asker: proposed([{ record: ServiceRequest }, { record: People }], TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answered_by: proposed({ decision: EscalationDecision }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
