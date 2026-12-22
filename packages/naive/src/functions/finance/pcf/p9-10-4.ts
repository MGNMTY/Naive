// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_1_1, E9_1_5, E9_3_4, E9_10 } from "./handles.ts";
import { E13_6_6, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1, E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AccountingPoliciesControl } from "../../metamodel/owed-controls.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";

// APQC PCF 8.0, element 10770, name: "Report results"
// APQC PCF 8.0, element 10770, definition: "Documenting and reporting accounting entries to formally report financial gains or losses experienced as a result of foreign exchange activity."
export const e9_10_4: Element = {
  id: "9.10.4", level: 3, parent: E9_10,
  pcf_id: 10770,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("result", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("to formally report financial gains or losses experienced as a result of foreign exchange activity", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_1_1,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E12_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
