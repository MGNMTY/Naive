import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4_9 } from "../../../assets/handles.ts";
import { E13_8_6 } from "../../../capabilities/handles.ts";
import { E9_3_2, E9_3_4, E9_5, E9_5_3 } from "../../handles.ts";
import { E7_7_1, E7_7_7, E7_7_8 } from "../../../human-capital/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { CompensationTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CompensationPlan, EmploymentContract, FinanceAgent, PayPeriodEnded, TimeEntry } from "../../../shared/owed.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { PayDeduction } from "../../../../records/types/pay-deduction.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { WithholdingStatement } from "../../../../records/types/withholding-statement.record.ts";

// APQC PCF 8.0, element 10754, name: "Manage pay"
// APQC PCF 8.0, element 10754, definition: "Managing the total payments made in employees payroll, including bonuses and compensation."
// Ours, printed from the slots below, name: "Pay the compensation for work done in each pay period"
// Ours, printed from the slots below, definition: "Pay the compensation for work done in each pay period, so that people are paid fairly and on time for work done in each pay period, in a way the business can afford. Who receives it is stated by the pay run record and the people record. What is given, and how much, is stated by the pay run record. What earns it is stated by the time entry record. The rule that sets it is stated by the employment contract record and the compensation plan record. When it is given is stated by the pay run record. It is approved only by the decision rights record and the delegation record. It starts when a pay period ends. It reads the time entry, people, tax registration, money account and connection records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run, payment, journal entry, pay deduction and withholding statement records."
export const e9_5_2: Element = {
  id: "9.5.2", level: 3, parent: E9_5,
  pcf_id: 10754,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("pay", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: PayRun, words: "work done in each pay period" }, {
    who: proposed([{ record: PayRun }, { record: People }], TEMPLATE_DRAFT),
    what: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    for: proposed({ record: TimeEntry }, TEMPLATE_DRAFT),
    rule: proposed([{ record: EmploymentContract }, { record: CompensationPlan }], TEMPLATE_DRAFT),
    when: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PayRun, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: PayDeduction, type: "stored", place: "inside" },
    { record: WithholdingStatement, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: PayPeriodEnded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E9_5_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
