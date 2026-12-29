import { E8_7_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, OperationsHealth } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20910, name: "Respond to unplanned operational issues"
// APQC PCF 8.0, element 20910, definition: "Addressing to an issue in operational activities within the IT function, that occur outside of normal routine or preventative maintenance."
// Ours, printed from the slots below, name: "Respond to each issue with a running IT service"
// Ours, printed from the slots below, definition: "Respond to each issue with a running IT service, so that what has gone wrong with a running IT service is put right, and does not come back. What went wrong is stated by the incident record. Whom it harms, and how badly, is stated by the incident record. Why it happened is stated by the incident record and the postmortem record. What puts it right is stated by the incident record. Who answers for it is stated by the service record. That it is over is shown by the incident record. It starts when the operations health record is written or the service record is written. It reads the operations health, connection, service and postmortem records. The IT agent performs it. It writes the incident record."
export const e8_7_6_5: Element = {
  id: "8.7.6.5", level: 4, parent: E8_7_6,
  pcf_id: 20910,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("respond to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Incident, words: "a running IT service" }, {
    what: proposed({ record: Incident }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Incident }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Incident }, { record: Postmortem }], TEMPLATE_DRAFT),
    fix: proposed({ record: Incident }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: OperationsHealth, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Service, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
