import { E9_7_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 10891, name: "Develop and confirm internal controls for treasury"
// APQC PCF 8.0, element 10891, definition: "Creating and managing the internal control systems for investments in bonds, currencies, and financial derivatives to verify procedures."
// Ours, printed from the slots below, name: "Set up the controls on holding and moving cash"
// Ours, printed from the slots below, definition: "Set up the controls on holding and moving cash, so that a mistake or a fraud in holding and moving cash is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control test record. What follows when it fails is stated by the corrective action record. It starts when the policy record is written. It reads the policy, risk and people records. It is held to the delegation record. The finance agent performs it. It writes the control record."
export const e9_7_1_7: Element = {
  id: "9.7.1.7", level: 4, parent: E9_7_1,
  pcf_id: 10891,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: MoneyAccount, words: "holding and moving cash" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    failed: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Risk, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E9_7_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify procedures", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
