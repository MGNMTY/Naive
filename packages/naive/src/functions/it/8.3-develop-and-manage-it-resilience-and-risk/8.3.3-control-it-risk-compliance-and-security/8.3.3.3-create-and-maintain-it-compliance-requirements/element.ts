import { E8_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20724, name: "Create and maintain IT compliance requirements"
// APQC PCF 8.0, element 20724, definition: "Develop and maintain IT compliance standards. Maintaining requirements set forth by such directives as GRCP, PMI RMP, CGRC, CGEIT, CRMA."
// Ours, printed from the slots below, name: "Keep each requirement of a company system under the rules that bind it"
// Ours, printed from the slots below, definition: "Keep each requirement of a company system under the rules that bind it, so that whoever makes a company system under the rules that bind it, and whoever checks it, mean the same thing by done. What must hold is stated by the control record. Where it comes from is stated by the obligation record and the policy record. What must meet it is stated by the control record. By when it must hold is stated by the obligation record. That it holds is shown by the control test record. It is changed or dropped only by the decision rights record. It starts when an obligation is added, a new threat is identified, a connection is added or the quarterly review falls due. It reads the obligation, policy and control records. It is held to the decision rights record. The IT agent performs it. It writes the control record."
export const e8_3_3_3: Element = {
  id: "8.3.3.3", level: 4, parent: E8_3_3,
  pcf_id: 20724,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Control, words: "a company system under the rules that bind it" }, {
    must_hold: proposed({ record: Control }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Control }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    check: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
