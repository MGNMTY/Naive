import { E10_3_1, E10_3_2_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, MaintenancePerformanceComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";

// APQC PCF 8.0, element 19241, name: "Specify maintenance policies"
// APQC PCF 8.0, element 19241, definition: "Communicating policies in regards to asset maintenance. Provide a clear set of procedures and policies that outline what will be involved in the maintenance process."
// Ours, printed from the slots below, name: "Set the policy on servicing each kind of asset, how often and by whom"
// Ours, printed from the slots below, definition: "Set the policy on servicing each kind of asset, how often and by whom, so that every case of servicing each kind of asset, how often and by whom is decided the same way, without asking each time. The rules are stated by the maintenance plan record. Whom and what they bind is stated by the maintenance plan record and the lease record. The figures it fixes are stated by the maintenance plan record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from maintenance performance, which activity 10.3.2.7 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the maintenance plan record. It starts when an asset is registered, a period starts or the maintenance forecast changes. It reads the maintenance plan and lease records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record."
export const e10_3_1_3: Element = {
  id: "10.3.1.3", level: 4, parent: E10_3_1,
  pcf_id: 19241,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: MaintenancePlan, words: "servicing each kind of asset, how often and by whom" }, {
    rules: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    binds: proposed([{ record: MaintenancePlan }, { record: Lease }], TEMPLATE_DRAFT),
    limits: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: MaintenancePerformanceComputation, from: E10_3_2_7 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
