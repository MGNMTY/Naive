import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_2, E11_1_2_5 } from "../../../handles.ts";
import { RiskAndComplianceAgent, RisksDue, RisksDueComputation } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16450, name: "Ensure risks and risk mitigation actions are monitored"
// APQC PCF 8.0, element 16450, definition: "Ensuring risk monitoring and mitigation activities. Monitor actions to enhance opportunities and reduce threats to project objectives."
// Ours, printed from the slots below, name: "Keep the schedule for looking again at each risk and its treatment"
// Ours, printed from the slots below, definition: "Keep the schedule for looking again at each risk and its treatment, so that everyone and everything looking again at each risk and its treatment needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the risk record. When each item starts and ends is stated by the risk record and risks due, which activity 11.1.2.5 computes. Who and what each item needs is stated by the risk record. What must come before what is stated by nothing, because reviews stand alone and no record puts one before another. What gives way when two collide is stated by nothing, because no record says which review gives way when two fall on the same day. An item is moved only by the risk record. It starts when the risk record is written. It reads the risk record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the audit finding record. It computes risks due."
export const e11_1_2_5: Element = {
  id: "11.1.2.5", level: 4, parent: E11_1_2,
  pcf_id: 16450,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Risk, words: "looking again at each risk and its treatment" }, {
    items: proposed({ record: Risk }, TEMPLATE_DRAFT),
    times: proposed([{ record: Risk }, { computed: RisksDueComputation, from: E11_1_2_5 }], TEMPLATE_DRAFT),
    uses: proposed({ record: Risk }, TEMPLATE_DRAFT),
    order: proposed({ none: "reviews stand alone and no record puts one before another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which review gives way when two fall on the same day" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RisksDue, type: "computed", place: "inside", by: RisksDueComputation }, { record: AuditFinding, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
