import { E9_2_3, E9_6_1, E9_6_2, E9_8 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ControlTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ControlEffectiveness, ControlEffectivenessComputation, ControlTestDue, FinanceAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const ControlExceptionFound = owed("control-exception-found", "trigger", "an event with no module yet", "an exception to a control is found");

// APQC PCF 8.0, element 21574, name: "Operate controls and monitor compliance with internal controls policies and procedures"
// APQC PCF 8.0, element 21574, definition: "Performing planning, management, operations, and monitoring of internal control mechanism policies and procedures in order to manage internal controls."
// Ours, printed from the slots below, name: "Run the controls on ledger entries, payments and everyday rules"
// Ours, printed from the slots below, definition: "Run the controls on ledger entries, payments and everyday rules, so that a mistake or a fraud in ledger entries, payments and everyday rules is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control test record. What follows when it fails is stated by the corrective action record. It starts when a control test falls due or an exception to a control is found. It reads the control, policy, journal entry, payment and risk records. The finance agent performs it. It writes the control test and control records. It computes control effectiveness."
export const e9_8_2: Element = {
  id: "9.8.2", level: 3, parent: E9_8,
  pcf_id: 21574,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Control, words: "ledger entries, payments and everyday rules" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    failed: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ControlTest, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: ControlEffectiveness, type: "computed", place: "inside", by: ControlEffectivenessComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Policy, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ControlTestDue },
    { kind: "event", ref: ControlExceptionFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("manage internal controls", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E9_6_1,"kind":"control"},{"to":E9_2_3,"kind":"control"},{"to":E9_6_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
