import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_2, E8_2_1_6, E8_2_5, E8_3_5, E8_3_8, E8_7_6, E8_7_7 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_2, E5_4_2 } from "../../../service-delivery/handles.ts";
import { GoalChanged, InitiativeChanged, ItAgent, ItAlignment, ItAlignmentComputation, TechnologyStrategyDecision, VenturePhaseControl, YearlyReviewDue } from "../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { Swot } from "../../../../records/types/swot.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20653, name: "Define business technology and governance strategy"
// APQC PCF 8.0, element 20653, definition: "Defining the need of technology in business and systematic implementation of IT investments. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). It comprises of assessing competitive technology components to ensure structural analysis, development, usage and security of technology for efficient business operations."
// Ours, printed from the slots below, name: "Decide the strategy for the technology the business uses and who governs it"
// Ours, printed from the slots below, definition: "Decide the strategy for the technology the business uses and who governs it, so that the separate choices about the technology the business uses and who governs it pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record and the constraints record. The approach chosen is stated by the technology strategy decision and the architecture principle record. What it chooses not to do is stated by the technology strategy decision. Why it should work is stated by the technology strategy decision and the strategic initiative record. Whether it works is seen from it alignment, which activity 8.2.1.6 computes. It is settled, and changed, only by the decision rights record. It starts when a goal changes, a strategic initiative changes or the yearly review falls due. It reads the goal, strategic initiative, constraints, industry anatomy, connection, configuration item, process and metric reading records. It is held to the decision rights and venture phase records. The IT agent performs it. It writes the architecture principle, research synthesis, decision record, strategic initiative and request records. It records the technology strategy decision. It computes it alignment."
export const e8_2_1: Element = {
  id: "8.2.1", level: 3, parent: E8_2,
  pcf_id: 20653,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("decide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: TechnologyStrategyDecision, words: "the technology the business uses and who governs it" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Swot }, { record: Constraints }], TEMPLATE_DRAFT),
    approach: proposed([{ decision: TechnologyStrategyDecision }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    gives_up: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ decision: TechnologyStrategyDecision }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TechnologyStrategyDecision, type: "stored", place: "inside" },
    { record: ArchitecturePrinciple, type: "stored", place: "inside" },
    { record: ItAlignment, type: "computed", place: "inside", by: ItAlignmentComputation },
    { record: ResearchSynthesis, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: StrategicInitiative, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Process, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: InitiativeChanged },
    { kind: "schedule", ref: YearlyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure structural analysis", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: proposed([{"to":E8_2_5,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_3_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_7,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
