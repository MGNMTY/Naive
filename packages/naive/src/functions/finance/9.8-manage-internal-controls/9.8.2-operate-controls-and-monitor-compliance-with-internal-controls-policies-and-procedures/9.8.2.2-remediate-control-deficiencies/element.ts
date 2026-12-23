import { E9_8_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ControlEffectiveness, FinanceAgent } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 10919, name: "Remediate control deficiencies"
// APQC PCF 8.0, element 10919, definition: "Taking corrective measures for policies, procedures, techniques, and mechanisms actions taken to minimize risk. (Conduct in accordance with Monitor control effectiveness [10918] in order to determine and rectify the control deficiencies.)"
// Ours, printed from the slots below, name: "Fix each issue with a control that failed its test"
// Ours, printed from the slots below, definition: "Fix each issue with a control that failed its test, so that what has gone wrong with a control that failed its test is put right, and does not come back. What went wrong is stated by the control test record. Whom it harms, and how badly, is stated by the risk record. Why it happened is stated by the corrective action record. What puts it right is stated by the corrective action record and the control record. Who answers for it is stated by the control record. That it is over is shown by the control test record. It starts when the control test record is written or the control effectiveness record is written. It reads the control, control test, control effectiveness and risk records. The finance agent performs it. It writes the control record."
export const e9_8_2_2: Element = {
  id: "9.8.2.2", level: 4, parent: E9_8_2,
  pcf_id: 10919,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("fix", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Control, words: "a control that failed its test" }, {
    what: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Risk }, TEMPLATE_DRAFT),
    cause: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    fix: proposed([{ record: CorrectiveAction }, { record: Control }], TEMPLATE_DRAFT),
    owner: proposed({ record: Control }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: ControlEffectiveness, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to minimize risk", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
