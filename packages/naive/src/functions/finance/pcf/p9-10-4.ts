// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_1_1, E9_1_5, E9_3_4, E9_10 } from "./handles.ts";
import { E13_6_6, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1, E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { ReportTemplate } from "../../metamodel/head-nouns.ts";
import { Artifact } from "../../../records/types/artifact.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AccountingPoliciesControl = owed("accounting-policies", "control", "a rule the function views name, with no module yet", "accounting policies");
const HedgeCurrencyDecision = owed("hedge-currency", "decision", "a decision kind with no module yet", "whether to hedge a currency");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 10770, name: "Report results"
// APQC PCF 8.0, element 10770, definition: "Documenting and reporting accounting entries to formally report financial gains or losses experienced as a result of foreign exchange activity."
// Ours, printed from the slots below, name: "Write the report on the gain or loss from moving exchange rates"
// Ours, printed from the slots below, definition: "Write the report on the gain or loss from moving exchange rates, so that its readers know how the gain or loss from moving exchange rates stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by the whether to hedge a currency decision. The period it covers is stated by the financial statement record. What it says is stated by the financial statement record and the journal entry record. Its figures come from the exchange rate record, the journal entry record and the money account record. When it is due is stated by nothing, because no record sets when this report is due. Who stands behind it is stated by the decision rights record. It starts when a period ends. It reads the exchange rate, journal entry, financial statement and money account records. It is held to the accounting policies record. The finance agent performs it. It writes the financial statement and journal entry records."
export const e9_10_4: Element = {
  id: "9.10.4", level: 3, parent: E9_10,
  pcf_id: 10770,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: FinancialStatement, words: "the gain or loss from moving exchange rates" }, {
    readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    decides: proposed({ decision: HedgeCurrencyDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    content: proposed([{ record: FinancialStatement }, { record: JournalEntry }], TEMPLATE_DRAFT),
    source: proposed([{ record: ExchangeRate }, { record: JournalEntry }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets when this report is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialStatement, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ExchangeRate, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: FinancialStatement, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: PeriodEnded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to formally report financial gains or losses experienced as a result of foreign exchange activity", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_1_1,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E12_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
