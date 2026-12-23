// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { RiskTemplate } from "../../metamodel/head-nouns.ts";
import { Control } from "../../../records/types/control.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 20706, name: "Develop and manage IT resilience and risk"
// APQC PCF 8.0, element 20706, definition: "Develop and include the processes required to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat to IT and cybersecurity. Build a dynamic, strategic, and integrated approach to managing IT and cyber risks, compliance obligations, and resilience, while ensuring alignment with global standards and frameworks. Suggested KPIs"
// Ours, printed from the slots below, name: "Manage each risk to company systems and data"
// Ours, printed from the slots below, definition: "Manage each risk to company systems and data, so that what could harm company systems and data is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record and the control record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the intake of a new business is finished, the IT risk tolerance is decided, a critical service is added, a new threat is identified, a critical service changes, the continuity review falls due, an obligation is added, a connection is added, the IT security review falls due, a control test falls due, an auditor asks, a release is deployed, a continuity exercise falls due, a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the industry anatomy, constraints, spend register, service, it service level, risk, access grant, configuration item, obligation, control test, audit, change request, software release, continuity plan, supplier, people, team plan, connection and service request records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the control, policy, permission and incident records. It records the IT risk tolerance, IT resilience strategy, risk reporting and data protection governance decisions. It raises a risk entry request, a control test request, a corrective action request, a continuity plan request and a training request. It computes it threat assessment, it continuity gaps, it security review, it compliance status, change control conformance and access review."
export const e8_3: Element = {
  id: "8.3", level: 2, parent: E8,
  pcf_id: 20706,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "company systems and data" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
    answer: proposed([{ record: Risk }, { record: Control }], TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to rapidly adapt and respond to any internal or external opportunity , demand , disruption , or threat to IT and cybersecurity", DEFINITION_CUE, 0.97),
  arrows: derived(readersOfWhatItWrites),
};
