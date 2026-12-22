// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E11 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { IssueTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";

// APQC PCF 8.0, element 11185, name: "Manage remediation efforts"
// APQC PCF 8.0, element 11185, definition: "Administering the efforts and activities for remediation. This process element requires the organization to create plans for corrective action in collaboration with government agencies and pertinent professional services agencies which specialize in remediation efforts relevant to the organization's operations. Additionally, the organization needs to consult experts to validate the plan, determine resources allocation, resolve any legal concerns, and formulate a company-wide policy for remediation."
// Ours, printed from the slots below, name: "Manage each issue with work that broke a rule or did harm"
// Ours, printed from the slots below, definition: "Manage each issue with work that broke a rule or did harm, so that what has gone wrong with work that broke a rule or did harm is put right, and does not come back. What went wrong is stated by the audit finding record and the incident record. Whom it harms, and how badly, is stated by the audit finding record and the incident record. Why it happened is stated by the corrective action record. What puts it right is stated by the corrective action record. Who answers for it is stated by the corrective action record. That it is over is shown by the corrective action record. It starts when an audit finding is recorded, a control test fails, an incident opens a remediation, the cause of damage is found, a corrective action needs a skill the business lacks, the founder asks for an expert, a corrective action is accepted, a remediation opens a legal question, a dispute opens a legal question, a claim opens a legal question, an authority notice opens a legal question, another function asks a legal question, an incident shows harm, a postmortem shows harm, a support case shows harm, an audit finding shows harm, a corrective action finds a rule wrong or missing or a function asks to depart from a rule. It reads the budget, money summary, people, authority notice, contract, obligation, incident, postmortem, support case, audit finding, control, risk and decision rights records. It is held to the remediation policy, publication policy, budget ceiling, privilege and decision rights records. The risk and compliance agent performs it. It writes the legal matter, legal hold, corrective action, policy and policy exception records. It records the remediation resources, engage counsel and policy change decisions. It raises a request to engage expert, a request to fund remediation, a staff remediation request, a counsel relationship request and a request to amend a function's policy."
export const e11_3: Element = {
  id: "11.3", level: 2, parent: E11,
  pcf_id: 11185,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: CorrectiveAction, words: "work that broke a rule or did harm" }, {
    what: proposed([{ record: AuditFinding }, { record: Incident }], TEMPLATE_DRAFT),
    harmed: proposed([{ record: AuditFinding }, { record: Incident }], TEMPLATE_DRAFT),
    cause: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    fix: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    owner: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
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
