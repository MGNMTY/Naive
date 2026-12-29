import { E8_3_1, E8_3_6_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItComplianceStatusComputation, ItRiskToleranceDecision } from "../../../../shared/owed.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20712, name: "Establish compliance objectives"
// APQC PCF 8.0, element 20712, definition: "Establishing compliance objectives which ensures that the organization has systems of internal controls that adequately measure and manage IT risk."
// Ours, printed from the slots below, name: "Set each goal for keeping company systems within the rules"
// Ours, printed from the slots below, definition: "Set each goal for keeping company systems within the rules, so that everyone working on keeping company systems within the rules can tell what is meant to become true, and whether it has. What is true once it is met is stated by the IT risk tolerance decision. The figure that shows it is stated by it compliance status, which activity 8.3.6.3 computes. The date it is meant for is stated by the obligation record. Who answers for it is stated by the obligation record. The larger goal it serves is stated by the obligation record and the constraints record. It is set, and changed, only by the decision rights record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the obligation, constraints and policy records. It is held to the decision rights record. The founder performs it. It writes the goal and request records. It records the IT risk tolerance decision."
export const e8_3_1_6: Element = {
  id: "8.3.1.6", level: 4, parent: E8_3_1,
  pcf_id: 20712,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Obligation, words: "keeping company systems within the rules" }, {
    true_when: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    measure: proposed({ computed: ItComplianceStatusComputation, from: E8_3_6_3 }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    owner: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    serves: proposed([{ record: Obligation }, { record: Constraints }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItRiskToleranceDecision, type: "stored", place: "inside" },
    { record: Goal, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
