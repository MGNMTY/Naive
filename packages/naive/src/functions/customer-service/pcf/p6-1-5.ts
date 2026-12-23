// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_1, E6_2_1, E6_2_2, E6_2_3 } from "./handles.ts";
import { E8_1_6, E8_7_3, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E3_5_2, E3_5_4 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { GoalTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerExperienceStrategy = owed("customer-experience-strategy", "record-type", "the function views name it; its schema is not built");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const SegmentAdded = owed("segment-added", "trigger", "an event with no module yet", "a segment is added");
const ServiceTargetsMissed = owed("service-targets-missed", "trigger", "an event with no module yet", "a period's results miss the service level targets");
const SupportChannelsChanged = owed("support-channels-changed", "trigger", "an event with no module yet", "the support channels change");

// APQC PCF 8.0, element 10383, name: "Establish target service level for each customer segment"
// APQC PCF 8.0, element 10383, definition: "Determining and implementing levels for customer services. Benchmark certain customer service practices, and base customer level services on those benchmarks. Create a service level agreement, which is an agreement designed to create a common understanding about services, priorities, and responsibilities."
// Ours, printed from the slots below, name: "Set each goal for prompt replies and fixes for each group of customers"
// Ours, printed from the slots below, definition: "Set each goal for prompt replies and fixes for each group of customers, so that everyone working on prompt replies and fixes for each group of customers can tell what is meant to become true, and whether it has. What is true once it is met is stated by the support policy record. The figure that shows it is stated by the support policy record and the support case record. The date it is meant for is stated by nothing, because each target gives a number of hours and no date by which it must be reached. Who answers for it is stated by nothing, because a target in the support policy names nobody who answers for it. The larger goal it serves is stated by the customer experience strategy record. It is set, and changed, only by the decision rights record. It starts when a segment is added, the support channels change or a period's results miss the service level targets. It reads the support policy, segment and support case records. It is held to the decision rights record. The customer service agent performs it. It writes the support policy record."
export const e6_1_5: Element = {
  id: "6.1.5", level: 3, parent: E6_1,
  pcf_id: 10383,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Segment, words: "prompt replies and fixes for each group of customers" }, {
    true_when: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    measure: proposed([{ record: SupportPolicy }, { record: SupportCase }], TEMPLATE_DRAFT),
    due: proposed({ none: "each target gives a number of hours and no date by which it must be reached" }, TEMPLATE_DRAFT),
    owner: proposed({ none: "a target in the support policy names nobody who answers for it" }, TEMPLATE_DRAFT),
    serves: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportPolicy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Segment, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SegmentAdded },
    { kind: "event", ref: SupportChannelsChanged },
    { kind: "event", ref: ServiceTargetsMissed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create a common understanding about services , priorities , and responsibilities", DEFINITION_CUE, 0.96),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E6_2_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
