import { E8_1_3, E8_1_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20620, name: "Determine IT performance indicators"
// APQC PCF 8.0, element 20620, definition: "Determining IT KPIs crucial to the organization's success. Measure indicators such as IT costs as percentage of revenue, IT maintenance ratio, and system downtime in an effort to evaluate the performance of IT across the organization."
// Ours, printed from the slots below, name: "Choose each metric of an IT service"
// Ours, printed from the slots below, definition: "Choose each metric of an IT service, so that how an IT service is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the service level record. It is worked out by the metric record. The latest reading is it service performance, which activity 8.1.7.1 computes. Later readings are compared with nothing, because no reading is marked as the one later readings are compared with. The target, and the bands around it, are stated by the service level record. Who answers for it is stated by the service level record. It starts when the service record is written. It reads the service, goal and spend register records. It is held to the publication policy record. The IT agent performs it. It writes the service level, metric and request records."
export const e8_1_3_3: Element = {
  id: "8.1.3.3", level: 4, parent: E8_1_3,
  pcf_id: 20620,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: ServiceLevel, words: "an IT service" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no reading is marked as the one later readings are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
