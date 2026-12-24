import { E9_7_1, E9_8_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ControlEffectivenessComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10888, name: "Monitor treasury procedures"
// APQC PCF 8.0, element 10888, definition: "Checking treasury processes in order to optimize company's liquidity, invest excess cash, and reduce its financial risks."
// Ours, printed from the slots below, name: "Watch the performance of the daily routine for handling cash"
// Ours, printed from the slots below, definition: "Watch the performance of the daily routine for handling cash, so that where the daily routine for handling cash falls short is seen while there is still time to act. What was expected is stated by the policy record. What happened is stated by the control test record. How far apart the two are is control effectiveness, which activity 9.8.2.1 computes. Why they differ is stated by the control test record. What is done about it is stated by the corrective action record. It starts when the policy record is written. It reads the policy, control and money account records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the control test record."
export const e9_7_1_4: Element = {
  id: "9.7.1.4", level: 4, parent: E9_7_1,
  pcf_id: 10888,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ControlTest, words: "the daily routine for handling cash" }, {
    expected: proposed({ record: Policy }, TEMPLATE_DRAFT),
    happened: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ControlEffectivenessComputation, from: E9_8_2_1 }, TEMPLATE_DRAFT),
    causes: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    answer: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ControlTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("optimize company 's liquidity", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
