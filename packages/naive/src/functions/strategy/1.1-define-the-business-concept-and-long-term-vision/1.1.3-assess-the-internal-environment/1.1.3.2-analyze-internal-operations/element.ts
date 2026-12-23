import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { E1_1_3, E1_1_3_2, E1_1_3_6 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { FreshnessProfiles } from "../../../../../records/types/freshness-profiles.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";

const TheOperations = { of: BUSINESS, words: "the operations of the business" };

// APQC PCF 8.0, element 19948, name: "Analyze internal operations"
// APQC PCF 8.0, element 19948, definition: "Identify key elements of operations and measure effectiveness of these elements within internal operations."
// Ours, printed from the slots below, name: "Analyze the business environment in the operations of the business"
// Ours, printed from the slots below, definition: "Analyze the business environment in the operations of the business, so that the business sees what in the operations of the business can help or hinder its objectives, early enough to act on it. The conditions now are stated by the product record and the process record. Which way each condition moves is stated by the metric reading record. What each could do to the business is stated by the swot record that activity 1.1.3.6 writes. What shows that it is so is stated by the metric reading record. What the business does about it is stated by the constraints record that activity 1.1.3.2 writes. When it is read again is stated by the freshness profiles record. It reads the product, budget, goal and constraints records. It writes the constraints record."
export const e1_1_3_2: Element = {
  id: "1.1.3.2", level: 4, parent: E1_1_3,
  pcf_id: 19948,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, TheOperations, {
    // What the business makes and where each product stands; each recurring process, its owner, its steps and how it runs.
    conditions: [{ record: Product }, { record: Process }],
    direction: { record: MetricReading },
    effect: { record: Swot, writer: E1_1_3_6 },
    // The figure read, the count behind it and where it came from.
    evidence: { record: MetricReading },
    answer: { record: Constraints, writer: E1_1_3_2 },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Constraints, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("the business sees what in the operations of the business can help or hinder its objectives, early enough to act on it", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};
