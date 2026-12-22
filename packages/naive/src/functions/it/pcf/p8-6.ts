// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ChangeTemplate } from "../../metamodel/head-nouns.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20824, name: "Deploy services/solutions"
// APQC PCF 8.0, element 20824, definition: "Executing IT services/solutions by creating a strategy for deployment. Plan and execute the changes. Plan and administer the release of its IT services and solutions. Suggested KPIs"
// Ours, printed from the slots below, name: "Deploy each change to the IT the business runs on"
// Ours, printed from the slots below, definition: "Deploy each change to the IT the business runs on, so that the IT the business runs on is altered on purpose, and what depended on the old way still works. What is altered is stated by the change request record. Why it is made is stated by the change request record. Whom and what it touches is stated by the change request record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the delegation record. That it took hold is shown by the software release record. It starts when the first deployment, deployment outcomes cross a line, a change is raised, a change is planned, an approved change's window opens or a release is verified. It reads the process, bug, obligation, service, configuration item, fixed asset, product, support policy, support case, team plan and service request records. It is held to the publication policy, delegation and decision rights records. The IT agent performs it. It writes the policy, change request, connection and software release records. It records the deployment standards decision. It raises a communications request and a training request. It computes deployment outcomes. It compiles implementation communications and deployment schedule."
export const e8_6: Element = {
  id: "8.6", level: 2, parent: E8,
  pcf_id: 20824,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("deploy", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangeRequest, words: "the IT the business runs on" }, {
    from_to: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    reason: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    touches: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    done: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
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
