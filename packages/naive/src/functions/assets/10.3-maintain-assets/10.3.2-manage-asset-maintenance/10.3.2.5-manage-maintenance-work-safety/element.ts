import { E10_3_2, E10_3_2_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, ReportHazardRequest } from "../../../../shared/owed.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { SafeWorkPermit } from "../../../../../records/types/safe-work-permit.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19250, name: "Manage maintenance work safety"
// APQC PCF 8.0, element 19250, definition: "Assuring that all safety laws and regulations are being implemented and followed. Align practices with regulatory bureaus such as OSHA, EHS, and ISO."
// Ours, printed from the slots below, name: "Keep the controls on safety during maintenance work"
// Ours, printed from the slots below, definition: "Keep the controls on safety during maintenance work, so that a mistake or a fraud in safety during maintenance work is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the work order record. It is performed by nothing, because no record names who checks that a job is safe to start. When it runs is stated by nothing, because no record says when in a job its safety is checked. That it ran is shown by the work order record. What follows when it fails is stated by a report hazard request that activity 10.3.2.5 raises. It starts when the maintenance schedule brings a job due or a work order finishes. It reads the work order and risk records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It writes the work order and safe work permit records. It raises a report hazard request."
export const e10_3_2_5: Element = {
  id: "10.3.2.5", level: 4, parent: E10_3_2,
  pcf_id: 19250,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Risk, words: "safety during maintenance work" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who checks that a job is safe to start" }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when in a job its safety is checked" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    failed: proposed({ request: ReportHazardRequest, raised_by: E10_3_2_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: ReportHazardRequest, type: "stored", place: "inside" },
    { record: SafeWorkPermit, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
