import { E9_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10887, name: "Develop treasury procedures"
// APQC PCF 8.0, element 10887, definition: "Making processes for investing. Create steps for investments in bonds, currencies, and financial derivatives in order to optimize company's liquidity, invest excess cash, and reduce its financial risks."
// Ours, printed from the slots below, name: "Write the process for moving, holding and investing cash"
// Ours, printed from the slots below, definition: "Write the process for moving, holding and investing cash, so that moving, holding and investing cash comes out the same way each time, whoever does the work. What starts it is stated by nothing, because the policy record holds the steps but no field for what starts them. What it takes in is stated by the money account record and the financial instrument record. The steps are stated by the policy record. The rules it is held to are stated by the policy record. What comes out is stated by the payment record and the financial instrument record. Whether it goes right is seen from the control test record. Who answers for it is stated by the policy record. It starts when the intake of a new business is finished, a new money account is added or a new financial instrument is added. It reads the policy, money account, financial instrument and people records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy record."
export const e9_7_1_3: Element = {
  id: "9.7.1.3", level: 4, parent: E9_7_1,
  pcf_id: 10887,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: MoneyAccount, words: "moving, holding and investing cash" }, {
    start: proposed({ none: "the policy record holds the steps but no field for what starts them" }, TEMPLATE_DRAFT),
    uses: proposed([{ record: MoneyAccount }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    steps: proposed({ record: Policy }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ record: Payment }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    watched: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    owner: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("optimize company 's liquidity", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
