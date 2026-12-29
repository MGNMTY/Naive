import { E13_6_4, E13_6_7, E13_8_4 } from "../../../capabilities/handles.ts";
import { E7_2_5 } from "../../../human-capital/handles.ts";
import { E8_4, E8_4_3_2 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ControlTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_4 } from "../../../products/handles.ts";
import { DataLifecycleConformance, DataLifecycleConformanceComputation, ItAgent, ObligationAdded, YearlyReviewDue } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";

const RecordTypeAdded = owed("record-type-added", "trigger", "an event with no module yet", "a record type is added");

// APQC PCF 8.0, element 20776, name: "Define and execute business information lifecycle planning and control"
// APQC PCF 8.0, element 20776, definition: "Develop and implement strategies to plan and manage the flow of an information system's data from creation and initial storage to the time when it becomes obsolete and deleted."
// Ours, printed from the slots below, name: "Run the controls on the keeping and erasing of information"
// Ours, printed from the slots below, definition: "Run the controls on the keeping and erasing of information, so that a mistake or a fraud in the keeping and erasing of information is stopped, or seen soon after. The risk it holds down is stated by the obligation record. What it checks or limits is stated by the policy record. It is performed by the knowledge sources record. When it runs is stated by nothing, because no record says how often the keeping and erasing of records is checked. That it ran is shown by data lifecycle conformance, which activity 8.4.3.2 computes. What follows when it fails is stated by the corrective action record. It starts when an obligation is added, a record type is added or the yearly review falls due. It reads the obligation, policy, knowledge sources and venture data model records. The IT agent performs it. It writes the policy record. It computes data lifecycle conformance."
export const e8_4_3: Element = {
  id: "8.4.3", level: 3, parent: E8_4,
  pcf_id: 20776,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Policy, words: "the keeping and erasing of information" }, {
    risk: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    check: proposed({ record: Policy }, TEMPLATE_DRAFT),
    by: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says how often the keeping and erasing of records is checked" }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
    failed: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DataLifecycleConformance, type: "computed", place: "inside", by: DataLifecycleConformanceComputation },
    { record: Policy, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ObligationAdded },
    { kind: "event", ref: RecordTypeAdded },
    { kind: "schedule", ref: YearlyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_4,"kind":"control"},{"to":E7_2_5,"kind":"control"},{"to":E13_6_7,"kind":"control"},{"to":E13_8_4,"kind":"control"},{"to":E2_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
