// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_1, E9_3_1, E9_7_1, E9_7_2, E9_7_3, E9_7_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const FundingStrategyDecision = owed("funding-strategy", "decision", "a decision kind with no module yet", "funding strategy");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const LongTermStrategyChanged = owed("long-term-strategy-changed", "trigger", "an event with no module yet", "the long-term strategy changes");

// APQC PCF 8.0, element 21694, name: "Develop and manage financial resources strategy"
// APQC PCF 8.0, element 21694, definition: "Ensuring the effective allocation, utilization, and sustainability of financial assets. Activities include analyzing internal and external financial drivers; identifying long- term funding needs; evaluating investment, capital, and liquidity requirements; and defining guiding financial principles that support enterprise objectives."
// Ours, printed from the slots below, name: "Develop the strategy for funding the goals over the long run"
// Ours, printed from the slots below, definition: "Develop the strategy for funding the goals over the long run, so that the separate choices about funding the goals over the long run pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the money summary record and the constraints record. The approach chosen is stated by the funding strategy decision. What it chooses not to do is stated by the funding strategy decision. Why it should work is stated by the forecast record. Whether it works is seen from the money summary record. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished, a goal changes or the long-term strategy changes. It reads the goal, constraints, money summary, budget, financial instrument and ownership records. It is held to the decision rights and venture phase records. The finance agent performs it. It writes the forecast and policy records. It records the funding strategy decision."
export const e9_1_1: Element = {
  id: "9.1.1", level: 3, parent: E9_1,
  pcf_id: 21694,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Goal, words: "funding the goals over the long run" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: MoneySummary }, { record: Constraints }], TEMPLATE_DRAFT),
    approach: proposed({ decision: FundingStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: FundingStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    progress: proposed({ record: MoneySummary }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Forecast, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: FundingStrategyDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Budget, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Ownership, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: LongTermStrategyChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_7_2,"kind":"control"},{"to":E9_7_1,"kind":"control"},{"to":E9_7_3,"kind":"control"},{"to":E9_3_1,"kind":"control"},{"to":E9_7_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
