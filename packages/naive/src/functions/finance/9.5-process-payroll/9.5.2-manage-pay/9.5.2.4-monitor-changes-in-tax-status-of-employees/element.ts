import { E9_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";
import { WithholdingStatement } from "../../../../../records/types/withholding-statement.record.ts";

// APQC PCF 8.0, element 10861, name: "Monitor changes in tax status of employees"
// APQC PCF 8.0, element 10861, definition: "Tracking changes in the salary structure of employees for tax deductions."
// Ours, printed from the slots below, name: "Apply each change to the tax held back from a person's pay"
// Ours, printed from the slots below, definition: "Apply each change to the tax held back from a person's pay, so that the tax held back from a person's pay is altered on purpose, and what depended on the old way still works. What is altered is stated by the pay run record. Why it is made is stated by the withholding statement record. Whom and what it touches is stated by the pay run record and the people record. What could go wrong is stated by nothing, because no record says what could go wrong when a tax status changes. How it is undone is stated by nothing, because no record says how a wrong tax status is put right. It is approved only by the decision rights record. That it took hold is shown by the pay run record. It starts when a pay period ends. It reads the pay run, people and tax registration records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run and withholding statement records."
export const e9_5_2_4: Element = {
  id: "9.5.2.4", level: 4, parent: E9_5_2,
  pcf_id: 10861,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.45), content: proposed("apply", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: PayRun, words: "the tax held back from a person's pay" }, {
    from_to: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    reason: proposed({ record: WithholdingStatement }, TEMPLATE_DRAFT),
    touches: proposed([{ record: PayRun }, { record: People }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a tax status changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a wrong tax status is put right" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: PayRun }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PayRun, type: "stored", place: "inside" },
    { record: WithholdingStatement, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: People, place: "inside" },
    { record: TaxRegistration, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
