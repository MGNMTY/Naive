// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9_2_3, E9_6_1, E9_6_2, E9_8, E9_8_2, E9_8_2_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ControlTemplate, IssueTemplate, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ControlEffectivenessComputation = owed("control-effectiveness", "computation", "a computation with no module yet");
const ControlEffectiveness = owed("control-effectiveness", "record-type", "a derived record type with no module yet");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ControlExceptionFound = owed("control-exception-found", "trigger", "an event with no module yet", "an exception to a control is found");
const ControlTestDue = owed("control-test-due", "trigger", "a schedule with no module yet", "a control test falls due");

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
