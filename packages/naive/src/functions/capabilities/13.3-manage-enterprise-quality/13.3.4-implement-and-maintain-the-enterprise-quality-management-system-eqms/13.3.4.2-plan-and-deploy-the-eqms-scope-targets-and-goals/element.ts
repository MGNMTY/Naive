import { E13_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityPlan } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 17500, name: "Plan and deploy the EQMS scope, targets, and goals"
// APQC PCF 8.0, element 17500, definition: "Establishing and effectively deploying the scope, targets, and goals of EQMS. Define the role of EQMS through nonconformance/corrective and preventive action, compliance/audit management, risk management, failure mode and effects analysis, and statistical process control. Implement EQMS into operational activities. Define the goals and objectives that are to be achieved by the EQMS."
// Ours, printed from the slots below, name: "Set each goal for the quality system and the work it covers"
// Ours, printed from the slots below, definition: "Set each goal for the quality system and the work it covers, so that everyone working on the quality system and the work it covers can tell what is meant to become true, and whether it has. What is true once it is met is stated by the quality plan record. The figure that shows it is stated by the metric record and the quality plan record. The date it is meant for is stated by the quality plan record. Who answers for it is stated by the quality plan record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the quality plan is accepted for the first time or the yearly management review of quality falls due. It reads the quality characteristic, quality plan, goal and metric reading records. It is held to the decision rights record. The capabilities agent performs it. It writes the metric, metric reading, process, project and request records."
export const e13_3_4_2: Element = {
  id: "13.3.4.2", level: 4, parent: E13_3_4,
  pcf_id: 17500,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: QualityPlan, words: "the quality system and the work it covers" }, {
    true_when: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    measure: proposed([{ record: Metric }, { record: QualityPlan }], TEMPLATE_DRAFT),
    due: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
