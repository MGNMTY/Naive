import { E8_7_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";

// APQC PCF 8.0, element 20925, name: "Manage IT user requests"
// APQC PCF 8.0, element 20925, definition: "Creating an effective plan and structure to address and resolve requests of IT users. Determine, record, and monitor user requests. Obtain information about the effectiveness and performance of the user request handling process from the IT users through various means."
// Ours, printed from the slots below, name: "Approve and track each request for access, equipment or software"
// Ours, printed from the slots below, definition: "Approve and track each request for access, equipment or software, so that whoever asks for access, equipment or software gets a fair answer in time. Who asks is stated by the service request record and the people record. What is asked is stated by the service request record. What entitles them to it is stated by the permission record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the service request record. The answer, and why, is stated by the service request record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the service request, people and permission records. The IT agent performs it. It writes the service request record."
export const e8_7_8_3: Element = {
  id: "8.7.8.3", level: 4, parent: E8_7_8,
  pcf_id: 20925,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("approve and track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "access, equipment or software" }, {
    asker: proposed([{ record: ServiceRequest }, { record: People }], TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Permission }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    answer: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: People, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
