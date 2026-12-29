import { E8_2_1, E8_2_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItAlignment, ItAlignmentComputation, TechnologyStrategyDecision } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20659, name: "Maintain IT strategic alignment"
// APQC PCF 8.0, element 20659, definition: "Maintaining alignment of the organization's business divisions and staff members with the organization's planned objectives for IT."
// Ours, printed from the slots below, name: "Run the controls on keeping IT in step with the business's goals"
// Ours, printed from the slots below, definition: "Run the controls on keeping IT in step with the business's goals, so that a mistake or a fraud in keeping IT in step with the business's goals is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by it alignment, which activity 8.2.1.6 computes. It is performed by it alignment, which activity 8.2.1.6 computes. When it runs is stated by nothing, because the check is worked out on each read and has no set time. That it ran is shown by it alignment, which activity 8.2.1.6 computes. What follows when it fails is stated by the technology strategy decision. It starts when the technology strategy decision is taken. It reads the goal, strategic initiative, technology strategy, connection and metric reading records. It is held to the decision rights and venture phase records. The IT agent performs it. It writes the decision record, strategic initiative and request records. It computes it alignment."
export const e8_2_1_6: Element = {
  id: "8.2.1.6", level: 4, parent: E8_2_1,
  pcf_id: 20659,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.67), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: TechnologyStrategyDecision, words: "keeping IT in step with the business's goals" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    by: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    when: proposed({ none: "the check is worked out on each read and has no set time" }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    failed: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItAlignment, type: "computed", place: "inside", by: ItAlignmentComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: StrategicInitiative, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: TechnologyStrategyDecision, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
