// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_9_3_3, E13_9_3_5 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { CapabilityTemplate } from "../../metamodel/head-nouns.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EhsPolicyDecision = owed("ehs-policy", "decision", "a decision kind with no module yet", "EHS policy");
const EhsReportDocument = owed("ehs-report", "document-kind", "a document kind with no module yet", "EHS report");
const EhsEvent = owed("ehs-event", "record-type", "the function views name it; its schema is not built");
const EhsProcessRequest = owed("ehs-process", "request", "a request kind with no module yet", "EHS process");
const EhsTrainingRequest = owed("ehs-training", "request", "a request kind with no module yet", "EHS training");

// APQC PCF 8.0, element 11179, name: "Manage environmental health and safety (EHS)"
// APQC PCF 8.0, element 11179, definition: "Determining the impacts of environmental health and safety. Create and implement the EHS program. Train and educate employees of the EHS function. Oversee and manage the EHS program."
// Ours, printed from the slots below, name: "Manage the capability for working without harm to people or the environment"
// Ours, printed from the slots below, definition: "Manage the capability for working without harm to people or the environment, so that the business can do what working without harm to people or the environment asks of it when it is needed. What it lets the business do is stated by the EHS policy decision. How well it can do it today is stated by the EHS report record. How well it needs to is stated by the obligation record and the EHS policy decision. It rests on the people record, an EHS training request that activity 13.9.3.5 raises and an EHS process request that activity 13.9.3.3 raises. What the shortfall costs is stated by the risk record. Who answers for it is stated by the EHS policy decision. It starts when a product is added, a site is added, an asset is added, a supplier is added, the yearly EHS review falls due, the EHS impacts are known, an EHS event happens, the EHS reporting period ends or an EHS event crosses a line. It reads the product, fixed asset, lease, supplier, hazardous substance, risk, metric reading, money summary and obligation records. It is held to the decision rights and EHS policy records. The capabilities agent performs it. It writes the ehs event and metric records. It records the EHS policy decision. It raises a request to register EHS risk, an EHS audit request, an EHS obligations and risks request, an EHS process request and an EHS training request. It compiles EHS report."
export const e13_9: Element = {
  id: "13.9", level: 2, parent: E13,
  pcf_id: 11179,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: EhsEvent, words: "working without harm to people or the environment" }, {
    does: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
    level: proposed({ record: EhsReportDocument }, TEMPLATE_DRAFT),
    needed: proposed([{ record: Obligation }, { decision: EhsPolicyDecision }], TEMPLATE_DRAFT),
    rests_on: proposed([{ record: People }, { request: EhsTrainingRequest, raised_by: E13_9_3_5 }, { request: EhsProcessRequest, raised_by: E13_9_3_3 }], TEMPLATE_DRAFT),
    shortfall: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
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
