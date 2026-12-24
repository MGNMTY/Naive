import { E8_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";

// APQC PCF 8.0, element 20762, name: "Respond to IT information security and network breaches"
// APQC PCF 8.0, element 20762, definition: "Address any form of unauthorized network breach such as unauthorized access or usage of data, applications, services, networks, and/or devices. Identify the root cause and take corrective measures to resolve the breach."
// Ours, printed from the slots below, name: "Handle each issue with a break-in to company systems or data"
// Ours, printed from the slots below, definition: "Handle each issue with a break-in to company systems or data, so that what has gone wrong with a break-in to company systems or data is put right, and does not come back. What went wrong is stated by the incident record. Whom it harms, and how badly, is stated by the incident record. Why it happened is stated by the incident record and the postmortem record. What puts it right is stated by the incident record. Who answers for it is stated by nothing, because an incident names no one who answers for it. That it is over is shown by the incident record. It starts when the permission record is written. It reads the connection and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the incident record."
export const e8_3_8_6: Element = {
  id: "8.3.8.6", level: 4, parent: E8_3_8,
  pcf_id: 20762,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("handle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Incident, words: "a break-in to company systems or data" }, {
    what: proposed({ record: Incident }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Incident }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Incident }, { record: Postmortem }], TEMPLATE_DRAFT),
    fix: proposed({ record: Incident }, TEMPLATE_DRAFT),
    owner: proposed({ none: "an incident names no one who answers for it" }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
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
