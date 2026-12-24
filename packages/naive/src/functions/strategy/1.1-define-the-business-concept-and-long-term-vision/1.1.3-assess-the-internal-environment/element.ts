import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_4_1, E13_5_1 } from "../../../capabilities/handles.ts";
import { E7_1_1 } from "../../../human-capital/handles.ts";
import { E8_2_4 } from "../../../it/handles.ts";
import { E3_3_8 } from "../../../marketing-and-sales/handles.ts";
import { type Element, hole, objectOf, proposed } from "../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_4_1 } from "../../../risk-and-compliance/handles.ts";
import { E5_2_2 } from "../../../service-delivery/handles.ts";
import { fromParent } from "../from-parent.ts";
import { E1_1, E1_1_3, E1_1_3_6, E1_1_5, E1_2_2, E1_2_3, E1_2_5, E1_2_6, E1_2_7, E1_3_1, E1_3_3 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { FreshnessProfiles } from "../../../../records/types/freshness-profiles.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Swot } from "../../../../records/types/swot.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

// The part of the business each environment below is about. APQC's characteristics, operations, systems and financial
// health are parts of the internal environment and not nouns of their own (EE-495), so each is a subject.
const TheBusinessItself = { of: BUSINESS, words: "the business itself" };
const ReadRecordChanged = owed("read-record-changed", "trigger", "an event with no module yet", "Finance or IT changes a record this process reads");

// APQC PCF 8.0, element 10019, name: "Assess the internal environment"
// APQC PCF 8.0, element 10019, definition: "Undertaking a review of the organization's in-house skills and resources in order to create a big-picture understanding of internal capacities. Assess the organization's capabilities in order to advance the advantageous and weed out the detrimental aspects. Identify synergic associations within the backdrop of the forces and players active in the market, and take into account all externalities."
// Ours, printed from the slots below, name: "Assess the business environment in the business itself"
// Ours, printed from the slots below, definition: "Assess the business environment in the business itself, so that the business sees what in the business itself can help or hinder its objectives, early enough to act on it. The conditions now are stated by the team plan record, the product record, the connection record and the money summary record. Which way each condition moves is stated by the team plan record, the forecast record and the metric reading record. What each could do to the business is stated by the swot record that activity 1.1.3.6 writes. What shows that it is so is stated by the swot record that activity 1.1.3.6 writes. What the business does about it is stated by the constraints record that process 1.1.3 writes. When it is read again is stated by the freshness profiles record. It starts when the intake of a new business is finished or Finance or IT changes a record this process reads. It reads the goal, budget, money summary, connection, team plan and product records. It is held to the venture phase record. The strategy agent performs it. It writes the constraints and swot records."
export const e1_1_3: Element = {
  id: "1.1.3", level: 3, parent: E1_1,
  pcf_id: 10019,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, TheBusinessItself, {
    // The roles filled and open, what each product is and where it stands, whether each connection works, and the cash.
    conditions: [{ record: TeamPlan }, { record: Product }, { record: Connection }, { record: MoneySummary }],
    // The roles planned by phase, the cash expected by period, and the trend of each metric.
    direction: [{ record: TeamPlan }, { record: Forecast }, { record: MetricReading }],
    // A strength is something to build on and a weakness holds the business back; each names the records that show it.
    effect: { record: Swot, writer: E1_1_3_6 },
    evidence: { record: Swot, writer: E1_1_3_6 },
    // What the business will not do because of how it is today, each limit with its reason.
    answer: { record: Constraints, writer: E1_1_3 },
    // How long each record type stays fresh before it must be checked again.
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Constraints, type: "stored", place: "inside" },
    { record: Swot, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Connection, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: fromParent.VenturePhase, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: fromParent.StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: fromParent.IntakeFinished }, { kind: "event", ref: ReadRecordChanged }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("advance the advantageous", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: proposed([{"to":E1_1_5,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_5,"kind":"input"},{"to":E1_2_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E7_1_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E8_2_4,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_5_1,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
