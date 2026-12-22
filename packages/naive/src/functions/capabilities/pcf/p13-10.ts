// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_10_1_5 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { CapabilityTemplate } from "../../metamodel/head-nouns.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SustainabilityPolicyDecision = owed("sustainability-policy", "decision", "a decision kind with no module yet", "sustainability policy");
const SustainabilityStatementDocument = owed("sustainability-statement", "document-kind", "a document kind with no module yet", "sustainability statement");
const SustainabilityProjectRequest = owed("sustainability-project", "request", "a request kind with no module yet", "sustainability project");

// APQC PCF 8.0, element 21588, name: "Manage sustainability"
// APQC PCF 8.0, element 21588, definition: "Developing and managing sustainability practices for the organization. Ensure proper understanding and communication of ESG standards, requirements, capabilities, and future trends. Promote awareness, alignment, and continuity."
// Ours, printed from the slots below, name: "Manage the capability for running the business sustainably"
// Ours, printed from the slots below, definition: "Manage the capability for running the business sustainably, so that the business can do what running the business sustainably asks of it when it is needed. What it lets the business do is stated by the sustainability policy decision. How well it can do it today is stated by the sustainability statement record. How well it needs to is stated by the goal record and the metric record. It rests on the supplier record, the people record and a sustainability project request that activity 13.10.1.5 raises. What the shortfall costs is stated by the risk record. Who answers for it is stated by the sustainability policy decision. It starts when Strategy's sustainability strategy is accepted, a disclosure duty arises, a period ends or a stakeholder asks about sustainability. It reads the long term strategy, obligation, supplier, metric reading, relationship and money summary records. It is held to the decision rights and publication policy records. The capabilities agent performs it. It writes the metric record. It records the sustainability policy decision. It raises a sustainability goals request, a disclosure obligations request, a sustainability project request, a sustainability training request and a request to send statement. It compiles sustainability statement."
export const e13_10: Element = {
  id: "13.10", level: 2, parent: E13,
  pcf_id: 21588,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: Metric, words: "running the business sustainably" }, {
    does: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    level: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    needed: proposed([{ record: Goal }, { record: Metric }], TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Supplier }, { record: People }, { request: SustainabilityProjectRequest, raised_by: E13_10_1_5 }], TEMPLATE_DRAFT),
    shortfall: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
