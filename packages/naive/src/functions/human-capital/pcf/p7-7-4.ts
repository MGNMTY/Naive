// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7_7 } from "./handles.ts";
import { NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { SystemTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const HrSystemConnectionRequest = owed("hr-system-connection", "request", "a request kind with no module yet", "HR system connection");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HrSystemAdded = owed("hr-system-added", "trigger", "an event with no module yet", "an HR system is added");
const HrSystemFailed = owed("hr-system-failed", "trigger", "an event with no module yet", "an HR system fails");

// APQC PCF 8.0, element 10525, name: "Manage human resource information systems"
// APQC PCF 8.0, element 10525, definition: "Administering and maintaining HR information systems that take care of activities related to HR, accounting, management, and payroll."
// Ours, printed from the slots below, name: "Manage the system for hiring, pay and staff records"
// Ours, printed from the slots below, definition: "Manage the system for hiring, pay and staff records, so that those who rely on hiring, pay and staff records can count on it to work, and know what happens when it does not. What it does for its users is stated by the connection record. What it is made of is stated by the connection record. What it is connected to is stated by the connection record. Who uses it is stated by nothing, because no record says who uses the HR systems. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by nothing, because no record says who answers for the HR systems. It starts when an HR system is added or an HR system fails. It reads the connection and money summary records. The human capital agent performs it. It raises a HR system connection request."
export const e7_7_4: Element = {
  id: "7.7.4", level: 3, parent: E7_7,
  pcf_id: 10525,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: Connection, words: "hiring, pay and staff records" }, {
    does: proposed({ record: Connection }, TEMPLATE_DRAFT),
    parts: proposed({ record: Connection }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ none: "no record says who uses the HR systems" }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record says who answers for the HR systems" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HrSystemConnectionRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: HrSystemAdded },
    { kind: "event", ref: HrSystemFailed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
