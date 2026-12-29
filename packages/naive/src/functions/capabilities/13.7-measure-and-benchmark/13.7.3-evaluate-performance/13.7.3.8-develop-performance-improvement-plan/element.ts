import { E13_7_3, E13_7_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, PerformanceReportDocument } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10276, name: "Develop performance improvement plan"
// APQC PCF 8.0, element 10276, definition: "Using performance indicators to report, analyze, and create a detailed performance improvement plan to bridge the performance gaps."
// Ours, printed from the slots below, name: "Draw up the plan for closing each gap in performance"
// Ours, printed from the slots below, definition: "Draw up the plan for closing each gap in performance, so that those who work on closing each gap in performance reach one result by a date, and each knows their part. The result it is meant to reach is stated by the metric record. The work that gets there is stated by a request request that activity 13.7.3.8 raises. Who does each part is stated by the metric record. By when each part is done is stated by nothing, because the request carries no dates until the work becomes a project. The money and hours it may use are stated by nothing, because the request carries no cost until the work becomes a project. What it takes for granted is stated by nothing, because the request does not say what it takes for granted. Whether it is on course is seen from the metric reading record. It is approved only by the decision rights record. It starts when the metric record is written, the metric reading record is written or the performance report record is written. It reads the metric, metric reading and performance report records. The capabilities agent performs it. It writes the decision record and request records."
export const e13_7_3_8: Element = {
  id: "13.7.3.8", level: 4, parent: E13_7_3,
  pcf_id: 10276,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Request, words: "closing each gap in performance" }, {
    result: proposed({ record: Metric }, TEMPLATE_DRAFT),
    work: proposed({ request: Request, raised_by: E13_7_3_8 }, TEMPLATE_DRAFT),
    who: proposed({ record: Metric }, TEMPLATE_DRAFT),
    dates: proposed({ none: "the request carries no dates until the work becomes a project" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the request carries no cost until the work becomes a project" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "the request does not say what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: PerformanceReportDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
