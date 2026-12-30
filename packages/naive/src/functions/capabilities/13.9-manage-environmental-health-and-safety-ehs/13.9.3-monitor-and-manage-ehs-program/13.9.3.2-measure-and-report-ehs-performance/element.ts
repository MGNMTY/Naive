import { E13_9_3, E13_9_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EhsPolicyDecision, EhsProcessRequest, EhsReportDocument } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { EhsEvent } from "../../../../../records/types/ehs-event.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";

// APQC PCF 8.0, element 11194, name: "Measure and report EHS performance"
// APQC PCF 8.0, element 11194, definition: "Using performance techniques and indicators. Utilize number of audits or inspections performed, safety committee meetings, the number and types of findings and observations, timely preventive maintenance tasks performed, etc."
// Ours, printed from the slots below, name: "Write the report on health, safety and the environment"
// Ours, printed from the slots below, definition: "Write the report on health, safety and the environment, so that its readers know how health, safety and the environment stands, and can trust the figures without asking again. Who reads it is stated by nothing, because nothing written says who reads this report. What they decide with it is stated by the EHS policy decision and an EHS process request that activity 13.9.3.3 raises. The period it covers is stated by the metric reading record. What it says is stated by the EHS report record. Its figures come from the ehs event record and the metric reading record. When it is due is stated by the metric record. Who stands behind it is stated by the decision rights record. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the ehs event and metric reading records. It is held to the EHS policy record. The capabilities agent performs it. It writes the metric record. It compiles EHS report."
export const e13_9_3_2: Element = {
  id: "13.9.3.2", level: 4, parent: E13_9_3,
  pcf_id: 11194,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: EhsEvent, words: "health, safety and the environment" }, {
    readers: proposed({ none: "nothing written says who reads this report" }, TEMPLATE_DRAFT),
    decides: proposed([{ decision: EhsPolicyDecision }, { request: EhsProcessRequest, raised_by: E13_9_3_3 }], TEMPLATE_DRAFT),
    period: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    content: proposed({ record: EhsReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: EhsEvent }, { record: MetricReading }], TEMPLATE_DRAFT),
    due: proposed({ record: Metric }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EhsReportDocument, type: "compiled", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EhsEvent, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
