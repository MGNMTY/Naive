import { E8_2_5, E8_2_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItMeasuresAndAllocationDecision, ItPerformanceComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20683, name: "Determine IT performance measures"
// APQC PCF 8.0, element 20683, definition: "Determining measures for evaluating the performance of IT services in the organization. Establish key performance indicators, including the IT services performance index."
// Ours, printed from the slots below, name: "Choose each metric of IT as a whole"
// Ours, printed from the slots below, definition: "Choose each metric of IT as a whole, so that how IT as a whole is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the IT measures and allocation decision and the metric record. It is worked out by the metric record. The latest reading is it performance, which activity 8.2.5.3 computes. Later readings are compared with nothing, because no reading is marked as the one later readings are compared with. The target, and the bands around it, are stated by the IT measures and allocation decision. Who answers for it is stated by the metric record. It starts when a period ends or IT spend crosses a line. It reads the goal and service records. It is held to the decision rights record. The founder performs it. It writes the metric and request records. It records the IT measures and allocation decision."
export const e8_2_5_1: Element = {
  id: "8.2.5.1", level: 4, parent: E8_2_5,
  pcf_id: 20683,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: ItMeasuresAndAllocationDecision, words: "IT as a whole" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ decision: ItMeasuresAndAllocationDecision }, { record: Metric }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ItPerformanceComputation, from: E8_2_5_3 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no reading is marked as the one later readings are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItMeasuresAndAllocationDecision, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
