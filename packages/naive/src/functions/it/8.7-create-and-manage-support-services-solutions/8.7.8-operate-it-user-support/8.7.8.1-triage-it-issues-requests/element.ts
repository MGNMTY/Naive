import { E8_7_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate, RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 20922, name: "Triage IT issues/requests"
// APQC PCF 8.0, element 20922, definition: "Evaluate and assign IT issues/requests accordingly to allow for the correct routing of IT issues to the relevant support teams."
// Ours, printed from the slots below, name: "Sort and route each request for IT help of any kind"
// Ours, printed from the slots below, definition: "Sort and route each request for IT help of any kind, so that whoever asks for IT help of any kind gets a fair answer in time. Who asks is stated by the service request record and the people record. What is asked is stated by the service request record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the service record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the service request record. Its other object is each issue with an IT service that someone reports, so that what has gone wrong with an IT service that someone reports is put right, and does not come back. What went wrong is stated by the incident record. Whom it harms, and how badly, is stated by the incident record. Why it happened is stated by the incident record. What puts it right is stated by the incident record. Who answers for it is stated by the service record. That it is over is shown by the incident record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the people, service, connection and support policy records. The IT agent performs it. It writes the incident and service request records."
export const e8_7_8_1: Element = {
  id: "8.7.8.1", level: 4, parent: E8_7_8,
  pcf_id: 20922,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.47), content: proposed("sort and route", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "IT help of any kind" }, {
    asker: proposed([{ record: ServiceRequest }, { record: People }], TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Service }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(IssueTemplate, { of: Incident, words: "an IT service that someone reports" }, {
      what: proposed({ record: Incident }, TEMPLATE_DRAFT),
      harmed: proposed({ record: Incident }, TEMPLATE_DRAFT),
      cause: proposed({ record: Incident }, TEMPLATE_DRAFT),
      fix: proposed({ record: Incident }, TEMPLATE_DRAFT),
      owner: proposed({ record: Service }, TEMPLATE_DRAFT),
      closed_when: proposed({ record: Incident }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Incident, type: "stored", place: "inside" },
    { record: ServiceRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to allow for the correct routing of IT issues to the relevant support teams", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
