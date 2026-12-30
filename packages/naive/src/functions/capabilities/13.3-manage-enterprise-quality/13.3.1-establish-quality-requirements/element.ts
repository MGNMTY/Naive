import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_1_4, E10_2_4 } from "../../../assets/handles.ts";
import { E13, E13_3, E13_6_5, E13_6_6 } from "../../handles.ts";
import { E8_5_5, E8_6_5, E8_7_6, E8_7_8 } from "../../../it/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { CapabilitiesAgent, QualityPlan } from "../../../shared/owed.ts";
import { E4_3_1, E4_3_2, E4_3_3 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { QualityCharacteristic } from "../../../../records/types/quality-characteristic.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { Values } from "../../../../records/types/values.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ProcessPublished = owed("process-published", "trigger", "an event with no module yet", "a process is published");
const RequirementAccepted = owed("requirement-accepted", "trigger", "an event with no module yet", "a requirement is accepted in Products");
const SupportCasesCrossedLine = owed("support-cases-crossed-line", "trigger", "an event with no module yet", "support cases on one product cross a line");

// APQC PCF 8.0, element 17472, name: "Establish quality requirements"
// APQC PCF 8.0, element 17472, definition: "Determining essential activities, processes, and attributes for securing enterprise quality. Outline critical characteristics for quality. Outline activities encouraging the preservation of quality. Create quality controls. Confirm capabilities in accordance with quality requirements. Finalize the plan for quality maintenance."
// Ours, printed from the slots below, name: "Set each requirement of good quality in a product or a process"
// Ours, printed from the slots below, definition: "Set each requirement of good quality in a product or a process, so that whoever makes good quality in a product or a process, and whoever checks it, mean the same thing by done. What must hold is stated by the quality plan record. Where it comes from is stated by the requirement record, the obligation record and the support case record. What must meet it is stated by the product record and the process record. By when it must hold is stated by the requirement record. That it holds is shown by the quality plan record. It is changed or dropped only by the decision rights record. It starts when a process is published, a requirement is accepted in Products or support cases on one product cross a line. It reads the requirement, product, support case, bug, obligation and process records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality plan, metric, request, quality characteristic, process, metric reading and decision record records."
export const e13_3_1: Element = {
  id: "13.3.1", level: 3, parent: E13_3,
  pcf_id: 17472,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: QualityPlan, words: "good quality in a product or a process" }, {
    must_hold: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Requirement }, { record: Obligation }, { record: SupportCase }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Product }, { record: Process }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityPlan, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: QualityCharacteristic, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Product, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Process, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Values, source: E13 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProcessPublished },
    { kind: "event", ref: RequirementAccepted },
    { kind: "event", ref: SupportCasesCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E4_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E13_6_5,"kind":"control"},{"to":E13_6_6,"kind":"control"},{"to":E4_3_1,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
