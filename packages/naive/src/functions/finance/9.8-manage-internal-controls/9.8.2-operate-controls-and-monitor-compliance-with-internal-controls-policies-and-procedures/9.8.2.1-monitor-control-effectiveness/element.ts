import { E9_8_2, E9_8_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ControlEffectiveness, ControlEffectivenessComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 10918, name: "Monitor control effectiveness"
// APQC PCF 8.0, element 10918, definition: "Overseeing the activities for internal controls. Observe the effectiveness of policies, procedures, techniques, and mechanisms actions taken to minimize risk."
// Ours, printed from the slots below, name: "Test the performance of each control on the books and the money"
// Ours, printed from the slots below, definition: "Test the performance of each control on the books and the money, so that where each control on the books and the money falls short is seen while there is still time to act. What was expected is stated by the control record. What happened is stated by the control test record. How far apart the two are is control effectiveness, which activity 9.8.2.1 computes. Why they differ is stated by the control test record. What is done about it is stated by the control record. It starts when a control test falls due or an exception to a control is found. It reads the control, policy, journal entry, payment and risk records. The finance agent performs it. It writes the control test record. It computes control effectiveness."
export const e9_8_2_1: Element = {
  id: "9.8.2.1", level: 4, parent: E9_8_2,
  pcf_id: 10918,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("test", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ControlTest, words: "each control on the books and the money" }, {
    expected: proposed({ record: Control }, TEMPLATE_DRAFT),
    happened: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ControlEffectivenessComputation, from: E9_8_2_1 }, TEMPLATE_DRAFT),
    causes: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    answer: proposed({ record: Control }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ControlTest, type: "stored", place: "inside" },
    { record: ControlEffectiveness, type: "computed", place: "inside", by: ControlEffectivenessComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Policy, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
