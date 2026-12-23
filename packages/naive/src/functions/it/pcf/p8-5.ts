// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8, E8_1_7_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { SystemTemplate } from "../../metamodel/head-nouns.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItServicePerformanceComputation = owed("it-service-performance", "computation", "a computation with no module yet");

// APQC PCF 8.0, element 20784, name: "Develop and manage services/solutions"
// APQC PCF 8.0, element 20784, definition: "Designing and maintaining the IT services/solutions catalogue. Evaluate the performance of IT services/solutions. Communicate the results to the management. Suggested KPIs"
// Ours, printed from the slots below, name: "Develop the system for the work the business does with software"
// Ours, printed from the slots below, definition: "Develop the system for the work the business does with software, so that those who rely on the work the business does with software can count on it to work, and know what happens when it does not. What it does for its users is stated by the requirement record and the product record. What it is made of is stated by the configuration item record. What it is connected to is stated by the connection record. Who uses it is stated by the service record. How well it is working is seen from it service performance, which activity 8.1.7.1 computes. What happens when it fails is stated by the continuity plan record and the connection record. Who answers for it is stated by the configuration item record. It starts when the intake of a new business is finished, a business case is decided, a tool is asked for, a solution is adopted, a notice of end of life arrives, a solution is designed, a solution is changed, a solution architecture is decided, a requirement is scheduled, a bug is assigned to a solution or a support case is assigned to a solution. It reads the product capability, spend register, constraints, budget, requirement, architecture principle, venture data model, bug, support case, product and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the connection and instruction file records. It records the build or buy, solution lifecycle and solution architecture decisions. It raises a policy exception request and a change request. It computes architecture conformance."
export const e8_5: Element = {
  id: "8.5", level: 2, parent: E8,
  pcf_id: 20784,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: Product, words: "the work the business does with software" }, {
    does: proposed([{ record: Requirement }, { record: Product }], TEMPLATE_DRAFT),
    parts: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Service }, TEMPLATE_DRAFT),
    state: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    failure: proposed([{ record: ContinuityPlan }, { record: Connection }], TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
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
