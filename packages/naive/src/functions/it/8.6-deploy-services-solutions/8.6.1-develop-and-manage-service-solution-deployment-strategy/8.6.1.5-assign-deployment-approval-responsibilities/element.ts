import { E8_6_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeploymentStandardsDecision, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20830, name: "Assign deployment approval responsibilities"
// APQC PCF 8.0, element 20830, definition: "Coordinating development approval responsibilities based on defined change standards."
// Ours, printed from the slots below, name: "Assign each role in approving IT changes"
// Ours, printed from the slots below, definition: "Assign each role in approving IT changes, so that every part of approving IT changes has one holder who knows it is theirs. What its holder answers for is stated by the deployment standards decision. What its holder may decide is stated by the decision rights record and the delegation record. What its holder must be able to do is stated by the team plan record. Who holds it is stated by the delegation record. Who oversees it is stated by the delegation record. Who stands in is stated by nothing, because no record names a stand-in for the person who approves. It starts when the policy record is written. It reads the team plan, deployment standards, decision rights, policy and delegation records. It is held to the decision rights and delegation records. The founder performs it. It writes the decision rights record. It records the deployment standards decision."
export const e8_6_1_5: Element = {
  id: "8.6.1.5", level: 4, parent: E8_6_1,
  pcf_id: 20830,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: Delegation, words: "approving IT changes" }, {
    does: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    may: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    needs: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    holder: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names a stand-in for the person who approves" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DeploymentStandardsDecision, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: DeploymentStandardsDecision, place: "inside" },
    { record: DecisionRights, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Delegation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_6_1 },
    { ref: Delegation, source: E8_6_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
