import { E8_7_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate, RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { UserAccount } from "../../../../../records/types/user-account.record.ts";

// APQC PCF 8.0, element 20927, name: "Resolve IT issues/requests"
// APQC PCF 8.0, element 20927, definition: "Creating a structure to resolve issues/requests of IT services using different mechanisms."
// Ours, printed from the slots below, name: "Resolve each issue with the IT a person uses"
// Ours, printed from the slots below, definition: "Resolve each issue with the IT a person uses, so that what has gone wrong with the IT a person uses is put right, and does not come back. What went wrong is stated by the service request record and the incident record. Whom it harms, and how badly, is stated by the service request record and the incident record. Why it happened is stated by the incident record. What puts it right is stated by the service request record and the incident record. Who answers for it is stated by the service record. That it is over is shown by the service request record and the incident record. Its other object is each request for something IT has agreed to provide, so that whoever asks for something IT has agreed to provide gets a fair answer in time. Who asks is stated by the service request record. What is asked is stated by the service request record. What entitles them to it is stated by the service request record. Who may answer it is stated by the service record. By when it is answered is stated by the service request record. The answer, and why, is stated by the service request record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the service request, service, connection and permission records. The IT agent performs it. It writes the service request and user account records."
export const e8_7_8_5: Element = {
  id: "8.7.8.5", level: 4, parent: E8_7_8,
  pcf_id: 20927,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: ServiceRequest, words: "the IT a person uses" }, {
    what: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    harmed: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    cause: proposed({ record: Incident }, TEMPLATE_DRAFT),
    fix: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    closed_when: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(RequestTemplate, { of: ServiceRequest, words: "something IT has agreed to provide" }, {
      asker: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
      asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
      entitled: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
      answered_by: proposed({ record: Service }, TEMPLATE_DRAFT),
      due: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
      answer: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }, { record: UserAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
