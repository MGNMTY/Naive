// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E11 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ObligationTemplate } from "../../metamodel/head-nouns.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { Filing } from "../../../records/types/filing.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 17467, name: "Manage compliance"
// APQC PCF 8.0, element 17467, definition: "Managing steps to confirm enduring compliance to industry regulations and government legislation."
// Ours, printed from the slots below, name: "Manage the obligations on how the business is run"
// Ours, printed from the slots below, definition: "Manage the obligations on how the business is run, so that the business does what it must about how the business is run, and can show that it did. What must or must not be done is stated by the obligation record and the policy record. Where it comes from is stated by the obligation record and the policy record. Who must do it is stated by the obligation record and the policy record. By when is stated by the obligation record. That it was kept is shown by the obligation record, the filing record and the control test record. What follows when it is not kept is stated by the obligation record and the corrective action record. It starts when the risk policy is accepted, a new obligation must be reflected in a policy, an internal audit is due, the intake of a new business is finished, the weekly compliance check is due, a new lease is added, a new equity grant is added, a new permit is added, a new tax registration is added or a notice from an authority arrives. It reads the risk, connection, ownership, lease, permit, tax registration, legal matter, constraint register, publication policy and relationship records. It is held to the venture phase, publication policy and decision rights records. The risk and compliance agent performs it. It writes the audit, obligation, control, policy, control test, audit finding, filing and authority notice records. It raises a controls tool request, a request to tighten connection, a request to pay fee, a regulator relationship request and a request to reflect an obligation in a policy. It computes compliance position, obligations due and compliance scorecard. It compiles privacy policy document and compliance calendar document."
export const e11_2: Element = {
  id: "11.2", level: 2, parent: E11,
  pcf_id: 17467,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "how the business is run" }, {
    says: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    source: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    bound: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed([{ record: Obligation }, { record: Filing }, { record: ControlTest }], TEMPLATE_DRAFT),
    broken: proposed([{ record: Obligation }, { record: CorrectiveAction }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to confirm enduring compliance to industry regulations and government legislation", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
