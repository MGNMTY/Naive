// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { CapabilityTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Process } from "../../../records/types/process.record.ts";

// APQC PCF 8.0, element 10013, name: "Develop and Manage Business Capabilities"
// APQC PCF 8.0, element 10013, definition: "Performing activities by an organization that are fundamental to the successful operation of the organization, even across functions in a business. Capabilities defined in the PCF include business process management; portfolio, program, and project management; quality management; change management; benchmarking; environmental health and safety management; and knowledge management."
// Ours, printed from the slots below, name: "Build the capability for running and improving the business's own work"
// Ours, printed from the slots below, definition: "Build the capability for running and improving the business's own work, so that the business can do what running and improving the business's own work asks of it when it is needed. What it lets the business do is stated by the process record. How well it can do it today is stated by the metric reading record. How well it needs to is stated by the goal record. It rests on the process record, the people record and the connection record. What the shortfall costs is stated by nothing, because no record says what weak ways of working cost the business. Who answers for it is stated by the element owners record."
export const e13: Element = {
  id: "13.0", level: 1, parent: BUSINESS,
  pcf_id: 10013,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: Process, words: "running and improving the business's own work" }, {
    does: proposed({ record: Process }, TEMPLATE_DRAFT),
    level: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    needed: proposed({ record: Goal }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Process }, { record: People }, { record: Connection }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what weak ways of working cost the business" }, TEMPLATE_DRAFT),
    owner: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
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
