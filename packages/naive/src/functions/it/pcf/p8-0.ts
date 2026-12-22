// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_2_5_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { SystemTemplate } from "../../metamodel/head-nouns.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Department } from "../../../records/types/department.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItPerformanceComputation = owed("it-performance", "computation", "a computation with no module yet");

// APQC PCF 8.0, element 20607, name: "Manage Information Technology (IT)"
// APQC PCF 8.0, element 20607, definition: "Managing process groups relevant to the business of information technology within an organization. The process groups include \"Develop and manage IT customer relationships\", \"Develop and manage IT business strategy\", \" Develop and manage IT resilience and risk\", \" Manage information\", \" Develop and manage services/solutions\", \"Deploy services/solutions\", and \" Create and manage support services/solutions\"."
// Ours, printed from the slots below, name: "Manage the system for the business's information and technology"
// Ours, printed from the slots below, definition: "Manage the system for the business's information and technology, so that those who rely on the business's information and technology can count on it to work, and know what happens when it does not. What it does for its users is stated by the service record. What it is made of is stated by the configuration item record and the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the service record. How well it is working is seen from it performance, which activity 8.2.5.3 computes. What happens when it fails is stated by the connection record and the incident record. Who answers for it is stated by the department record."
export const e8: Element = {
  id: "8.0", level: 1, parent: BUSINESS,
  pcf_id: 20607,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: Service, words: "the business's information and technology" }, {
    does: proposed({ record: Service }, TEMPLATE_DRAFT),
    parts: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Service }, TEMPLATE_DRAFT),
    state: proposed({ computed: ItPerformanceComputation, from: E8_2_5_3 }, TEMPLATE_DRAFT),
    failure: proposed([{ record: Connection }, { record: Incident }], TEMPLATE_DRAFT),
    owner: proposed({ record: Department }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  controls: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  mechanism: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  trigger: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  conditions: hole("it follows the function's contract, which a person writes and confirms (B2)"),
  purpose: hole("a person says what the business gets from this function (B2)"),
  arrows: derived(readersOfWhatItWrites),
};
