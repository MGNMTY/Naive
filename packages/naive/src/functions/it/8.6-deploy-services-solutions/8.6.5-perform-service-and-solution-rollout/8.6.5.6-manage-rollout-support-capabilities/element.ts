import { E8_6_5, E8_7_5_10 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, SupportDemandComputation } from "../../../../shared/owed.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20864, name: "Manage rollout support capabilities"
// APQC PCF 8.0, element 20864, definition: "Managing the necessary skills and competencies required to efficiently provide IT resolution for rollout through the support structure. Identify the gaps and needs in support structure."
// Ours, printed from the slots below, name: "Keep up the capability for helping people through a rollout"
// Ours, printed from the slots below, definition: "Keep up the capability for helping people through a rollout, so that the business can do what helping people through a rollout asks of it when it is needed. What it lets the business do is stated by the support policy record. How well it can do it today is stated by support demand, which activity 8.7.5.10 computes. How well it needs to is stated by the support policy record. It rests on the team plan record and the support policy record. What the shortfall costs is stated by nothing, because no record puts a cost on late help during a rollout. Who answers for it is stated by the team plan record. It starts when a release is verified. It reads the support policy and team plan records. The IT agent performs it. It writes the software release record."
export const e8_6_5_6: Element = {
  id: "8.6.5.6", level: 4, parent: E8_6_5,
  pcf_id: 20864,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: SupportPolicy, words: "helping people through a rollout" }, {
    does: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    level: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    needed: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: TeamPlan }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record puts a cost on late help during a rollout" }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
