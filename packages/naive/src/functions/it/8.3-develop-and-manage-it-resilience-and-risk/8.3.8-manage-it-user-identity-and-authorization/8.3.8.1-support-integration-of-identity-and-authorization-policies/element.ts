import { E8_3_8, E8_3_8_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessReviewComputation, ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20757, name: "Support integration of identity and authorization policies"
// APQC PCF 8.0, element 20757, definition: "Create and implement policies that integrate authorization policies with authorized profiles of users meant to access network resources."
// Ours, printed from the slots below, name: "Apply the policy on who may use which system"
// Ours, printed from the slots below, definition: "Apply the policy on who may use which system, so that every case of who may use which system is decided the same way, without asking each time. The rules are stated by the delegation record and the permission record. Whom and what they bind is stated by the permission record. The figures it fixes are stated by the delegation record. A departure from a rule is allowed only by the decision rights record. A broken rule is seen from access review, which activity 8.3.8.5 computes. It is approved, and changed, only by the delegation record. When it is read again is stated by nothing, because no date is set to read the access rules again. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the team plan and connection records. It is held to the delegation record. The IT agent performs it. It writes the permission record."
export const e8_3_8_1: Element = {
  id: "8.3.8.1", level: 4, parent: E8_3_8,
  pcf_id: 20757,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("apply", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Delegation, words: "who may use which system" }, {
    rules: proposed([{ record: Delegation }, { record: Permission }], TEMPLATE_DRAFT),
    binds: proposed({ record: Permission }, TEMPLATE_DRAFT),
    limits: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    breach: proposed({ computed: AccessReviewComputation, from: E8_3_8_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    review: proposed({ none: "no date is set to read the access rules again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E8_3_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
