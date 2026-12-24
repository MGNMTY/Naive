import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { E1_1_3, E1_1_3_3 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

const ProcessBaseline = owed("process-baseline", "record-type", "the Strategy view has 1.1.3.3 write process baselines; no record type says which reading of a metric is its baseline");

// APQC PCF 8.0, element 10031, name: "Create baselines for current processes"
// APQC PCF 8.0, element 10031, definition: "Establishing baselines that provide standards for assessing performance levels and allow for a relational benchmarking of current processes. Undertake a survey of archival performance records, conducted in conjunction by the management and the operations personnel. Take into account the organization's internal objectives, particularly for process improvement and enhancement. Understand industry best practices."
// Ours, printed from the slots below, name: "Create each metric of each current process"
// Ours, printed from the slots below, definition: "Create each metric of each current process, so that how each current process is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with the process baseline record that activity 1.1.3.3 writes. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It writes the constraints record."
export const e1_1_3_3: Element = {
  id: "1.1.3.3", level: 4, parent: E1_1_3,
  pcf_id: 10031,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Process, words: "each current process" }, {
    question: { record: Metric },
    measured: { record: Metric },
    calculation: { record: Metric },
    latest: { record: MetricReading },
    baseline: { record: ProcessBaseline, writer: E1_1_3_3 },
    target: { record: Metric },
    owner: { record: Metric },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Constraints, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: hole("no record type holds a process baseline, so its program has no task that reads anything yet, and the view names only what the process reads"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("how each current process is doing is seen in a figure that means the same thing each time and asks someone to act", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};
