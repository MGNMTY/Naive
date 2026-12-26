import { E8_7_5, E8_7_5_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, SupportDemand, SupportDemandComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { ItCustomerNeed } from "../../../../../records/types/it-customer-need.record.ts";

// APQC PCF 8.0, element 20899, name: "Communicate service support needs"
// APQC PCF 8.0, element 20899, definition: "Conveying service support needs within the organization, with the objective of providing required support services. Define processes and procedures needed to support users of IT services and solutions. Convey these procedures to appropriate governing authority."
// Ours, printed from the slots below, name: "Send the communication about each gap in IT support"
// Ours, printed from the slots below, definition: "Send the communication about each gap in IT support, so that the people each gap in IT support matters to know what they need to know, in time to use it. Whom it is for is stated by the team plan record and the decision rights record. What it says is stated by support demand, which activity 8.7.5.5 computes. In whose name it is sent is stated by nothing, because no record says who speaks for IT support. Where and when it reaches them is stated by nothing, because no record says where or when the business hears from IT support. What it changed is seen from the team plan record. It goes out only once approved by nothing, because no record asks for approval of a message that stays inside the business. It starts when a period ends or a support case could have run long since the last run. It reads the support demand and support policy records. The IT agent performs it. It writes the it customer need record. It computes support demand."
export const e8_7_5_5: Element = {
  id: "8.7.5.5", level: 4, parent: E8_7_5,
  pcf_id: 20899,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: SupportPolicy, words: "each gap in IT support" }, {
    audience: proposed([{ record: TeamPlan }, { record: DecisionRights }], TEMPLATE_DRAFT),
    message: proposed({ computed: SupportDemandComputation, from: E8_7_5_5 }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says who speaks for IT support" }, TEMPLATE_DRAFT),
    channel: proposed({ none: "no record says where or when the business hears from IT support" }, TEMPLATE_DRAFT),
    effect: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "no record asks for approval of a message that stays inside the business" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation }, { record: ItCustomerNeed, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportDemand, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.87, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
