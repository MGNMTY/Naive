import { E8_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ImplementationCommunicationsDocument, ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { EmployeeCommunication } from "../../../../../records/types/employee-communication.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20838, name: "Create implementation communications"
// APQC PCF 8.0, element 20838, definition: "Coordinating change implementation in IT services and solutions communications with employees and stakeholders."
// Ours, printed from the slots below, name: "Write the communication about a planned IT change"
// Ours, printed from the slots below, definition: "Write the communication about a planned IT change, so that the people a planned IT change matters to know what they need to know, in time to use it. Whom it is for is stated by the change request record and the service record. What it says is stated by the implementation communications record. In whose name it is sent is stated by nothing, because no record says in whose name word of an IT change goes out. Where and when it reaches them is stated by the publication policy record. What it changed is seen from nothing, because no record shows whether people saw it before the change. It goes out only once approved by the publication policy record. It starts when the change request record is written. It reads the change request, product and service records. The IT agent performs it. It writes the employee communication record. It compiles implementation communications."
export const e8_6_2_6: Element = {
  id: "8.6.2.6", level: 4, parent: E8_6_2,
  pcf_id: 20838,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ChangeRequest, words: "a planned IT change" }, {
    audience: proposed([{ record: ChangeRequest }, { record: Service }], TEMPLATE_DRAFT),
    message: proposed({ record: ImplementationCommunicationsDocument }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name word of an IT change goes out" }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ none: "no record shows whether people saw it before the change" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ImplementationCommunicationsDocument, type: "compiled", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
