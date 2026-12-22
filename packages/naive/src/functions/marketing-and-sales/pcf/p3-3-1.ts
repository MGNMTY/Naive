// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../metamodel/derivations.ts";
import { GoalTemplate } from "../../metamodel/head-nouns.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChannelPerformance = owed("channel-performance", "record-type", "a derived record type with no module yet");
const CustomerMeasures = owed("customer-measures", "record-type", "a derived record type with no module yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const PeriodStarted = owed("period-started", "trigger", "a schedule with no module yet", "a period starts");

// APQC PCF 8.0, element 10148, name: "Establish goals, objectives, and measures for products/services by channel/segment"
// APQC PCF 8.0, element 10148, definition: "Determining what to achieve by marketing. Create qualitative and quantitative targets. Establish metrics to track performance (for individual Market segments [10109] and Channels for target segments [10129]). Enlist the head of marketing to determine marketing priorities and the related measures. (The decision in establishing these goals, objectives, and metrics is founded in Develop marketing strategy [10102] and takes cues from current priorities and organizational strategy.)"
// Ours, printed from the slots below, name: "Set each goal for marketing a product in one channel or customer group"
// Ours, printed from the slots below, definition: "Set each goal for marketing a product in one channel or customer group, so that everyone working on marketing a product in one channel or customer group can tell what is meant to become true, and whether it has. What is true once it is met is stated by the marketing plan record. The figure that shows it is stated by the marketing plan record. The date it is meant for is stated by the marketing plan record. Who answers for it is stated by the marketing plan record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a goal changes or a period starts. It reads the goal, segment, channel, product, channel performance and customer measures records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the marketing plan record."
export const e3_3_1: Element = {
  id: "3.3.1", level: 3, parent: E3_3,
  pcf_id: 10148,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: MarketingPlan, words: "marketing a product in one channel or customer group" }, {
    true_when: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    measure: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    due: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingPlan, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Product, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "schedule", ref: PeriodStarted },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to track performance ( for individual Market segments", DEFINITION_CUE, 0.91),
  arrows: derived(readersOfWhatItWrites),
};
