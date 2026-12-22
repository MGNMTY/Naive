// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E12, E12_4_4_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ObligationTemplate } from "../../metamodel/head-nouns.ts";
import { LegalMatter } from "../../../records/types/legal-matter.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BoundaryComplianceStatusComputation = owed("boundary-compliance-status", "computation", "a computation with no module yet");
const CompliancePositionComputation = owed("compliance-position", "computation", "a computation with no module yet");

// APQC PCF 8.0, element 11013, name: "Manage legal and ethical issues"
// APQC PCF 8.0, element 11013, definition: "Managing legal practices to abide by the law, as well as ethical practices."
// Ours, printed from the slots below, name: "Manage the obligations on acting lawfully and ethically"
// Ours, printed from the slots below, definition: "Manage the obligations on acting lawfully and ethically, so that the business does what it must about acting lawfully and ethically, and can show that it did. What must or must not be done is stated by the obligation record, the policy record and the values record. Where it comes from is stated by the obligation record and the policy record. Who must do it is stated by the obligation record and the policy record. By when is stated by the obligation record. That it was kept is shown by compliance position, which activity 11.2.2.4 computes and boundary compliance status, which activity 12.4.4.2 computes. What follows when it is not kept is stated by the obligation record and the legal matter record. It starts when the values change, a policy changes, a governance record changes, a disclosure that states governance falls due, an obligation names an area a preventive program would cover, a risk names an area a preventive program would cover, an occurrence of a meeting obligation falls due, such as the monthly or quarterly update or the annual meeting, a filing falls due, a period ends, a legal question exceeds what the business can answer itself, a legal matter needs counsel, a product creates something protectable, a brand creates something protectable, the renewal of an intellectual property asset falls due, a misuse of intellectual property is routed to External relationships, a dispute is routed to External relationships, a claim is routed to External relationships, a legal question is routed to External relationships, a relationship of External relationships' own reaches the point of an agreement or another function asks for terms to be negotiated. It reads the values, decision rights, delegation, founder agreement, board, ownership, filing, meeting obligation, disclosure, budget, money summary, ip asset, product, marketing brand, legal matter, policy, relationship, raise, obligation, risk and constraints records. It is held to the publication policy and decision rights records and the rule that a person signs it. The external relationships agent performs it. It writes the stakeholder agreement record. It records the engage counsel and settle, defend or do nothing decisions. It raises a request to adopt the policy, a change governance request, a preventive program request, a request to close the gap, a request to open the legal matter, a budget and payment request, a request to protect the right, a request to open the dispute matter, a legal question request and a contract for another role request. It computes boundary compliance status and legal performance. It compiles code of ethics and governance summary."
export const e12_4: Element = {
  id: "12.4", level: 2, parent: E12,
  pcf_id: 11013,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "acting lawfully and ethically" }, {
    says: proposed([{ record: Obligation }, { record: Policy }, { record: Values }], TEMPLATE_DRAFT),
    source: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    bound: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed([{ computed: CompliancePositionComputation }, { computed: BoundaryComplianceStatusComputation, from: E12_4_4_2 }], TEMPLATE_DRAFT),
    broken: proposed([{ record: Obligation }, { record: LegalMatter }], TEMPLATE_DRAFT),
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
