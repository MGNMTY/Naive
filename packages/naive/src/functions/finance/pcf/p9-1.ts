// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_1_2_5, E9_1_3_6, E9_1_4_2, E9_1_5_1, E9_1_5_4 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { InformationTemplate, PlanTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BudgetVarianceComputation = owed("budget-variance", "computation", "a computation with no module yet");
const CostDriverMeasuresComputation = owed("cost-driver-measures", "computation", "a computation with no module yet");
const FinancialPerformanceComputation = owed("financial-performance", "computation", "a computation with no module yet");
const ProfitabilityComputation = owed("profitability", "computation", "a computation with no module yet");
const Profitability = owed("profitability", "record-type", "a derived record type with no module yet");
const ChangeMixRequest = owed("change-mix", "request", "a request kind with no module yet", "change mix");

// APQC PCF 8.0, element 10728, name: "Perform planning and management accounting"
// APQC PCF 8.0, element 10728, definition: "Determining different stages of the planning process and accounting. Classify, determine, analyze, interpret, and communicate information to make up-to-date business decisions for better management and control functions. Suggested KPIs"
// Ours, printed from the slots below, name: "Make and follow the plan for earning and spending"
// Ours, printed from the slots below, definition: "Make and follow the plan for earning and spending, so that those who work on earning and spending reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the budget record and the strategic initiative record. Who does each part is stated by the people record and the element owners record. By when each part is done is stated by the budget record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by the forecast record. Whether it is on course is seen from budget variance, which activity 9.1.2.5 computes and financial performance, which activity 9.1.5.1 computes. It is approved only by the decision rights record. Its other object is the information about costs and profit, so that anyone who may see it can rely on what is on record about costs and profit. What it says is stated by profitability, which activity 9.1.3.6 computes and cost driver measures, which activity 9.1.4.2 computes. Where it comes from is stated by the journal entry record and the ledger account record. What it is used for is stated by a change mix request that activity 9.1.5.4 raises and the spend register record. That it is right is shown by the journal entry record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long cost and profit figures are kept. It starts when the long-term strategy changes, a goal changes, the intake of a new business is finished, the monthly spend review falls due, a new recurring charge appears on a money account, a period ends or a new product is proposed. It reads the constraints, financial instrument, ownership, strategic initiative, people, money summary, service offer, purchase order, connection, fixed asset, lease, invoice, payment, opportunity, product, validation pricing, goal, service engagement and customer account records. It is held to the budget policy, venture phase and decision rights records. The finance agent performs it. It writes the budget, forecast, policy, journal entry, ledger account and spend register records. It records the funding strategy decision. It raises a change mix request. It computes budget variance, profitability, cost variance, cost driver measures and financial performance. It compiles profitability report."
export const e9_1: Element = {
  id: "9.1", level: 2, parent: E9,
  pcf_id: 10728,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.37), content: proposed("make and follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Budget, words: "earning and spending" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed([{ record: Budget }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    who: proposed([{ record: People }, { record: ElementOwners }], TEMPLATE_DRAFT),
    dates: proposed({ record: Budget }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: BudgetVarianceComputation, from: E9_1_2_5 }, { computed: FinancialPerformanceComputation, from: E9_1_5_1 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(InformationTemplate, { of: Profitability, words: "costs and profit" }, {
      holds: proposed([{ computed: ProfitabilityComputation, from: E9_1_3_6 }, { computed: CostDriverMeasuresComputation, from: E9_1_4_2 }], TEMPLATE_DRAFT),
      source: proposed([{ record: JournalEntry }, { record: LedgerAccount }], TEMPLATE_DRAFT),
      used_for: proposed([{ request: ChangeMixRequest, raised_by: E9_1_5_4 }, { record: SpendRegister }], TEMPLATE_DRAFT),
      correct: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
      access: proposed({ record: Permission }, TEMPLATE_DRAFT),
      kept_until: proposed({ none: "no record says how long cost and profit figures are kept" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to make up - to - date business decisions for better management and control functions", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
