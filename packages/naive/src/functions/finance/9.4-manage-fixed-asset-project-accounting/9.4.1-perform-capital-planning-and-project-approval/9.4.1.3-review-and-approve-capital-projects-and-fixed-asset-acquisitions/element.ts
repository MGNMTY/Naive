import { E9_4_1, E9_4_1_3, E9_4_1_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapitalInvestmentPolicyControl, CapitalJustification, CapitalJustificationComputation, CapitalProjectDecision, Founder, OpenProjectRequest } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10846, name: "Review and approve capital projects and fixed-asset acquisitions"
// APQC PCF 8.0, element 10846, definition: "Evaluating and supporting capital investments in projects and fixed assets. Confirm details of capital projects. Secure approvals from managements for large investments."
// Ours, printed from the slots below, name: "Make the decision about each large project or asset purchase that is proposed"
// Ours, printed from the slots below, definition: "Make the decision about each large project or asset purchase that is proposed, so that the choice about each large project or asset purchase that is proposed is made once, by the one who may make it, for reasons that can be read later. The question is stated by the capital project decision. What could be chosen is stated by the project record and the capital project decision. The options are judged by the policy record. What is known about each option is stated by capital justification, which activity 9.4.1.4 computes and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by a request to open project that activity 9.4.1.3 raises. It starts when the budget record is written or the policy record is written. It reads the capital justification, project, fixed asset, lease, budget, forecast, policy and decision record records. It is held to the capital investment policy and decision rights records. The founder performs it. It writes the decision record and request records."
export const e9_4_1_3: Element = {
  id: "9.4.1.3", level: 4, parent: E9_4_1,
  pcf_id: 10846,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Project, words: "each large project or asset purchase that is proposed" }, {
    question: proposed({ decision: CapitalProjectDecision }, TEMPLATE_DRAFT),
    options: proposed([{ record: Project }, { decision: CapitalProjectDecision }], TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: CapitalJustificationComputation, from: E9_4_1_4 }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: OpenProjectRequest, raised_by: E9_4_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalJustification, place: "inside" },
    { record: Project, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Policy, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CapitalInvestmentPolicyControl, source: E9_4_1 },
    { ref: DecisionRights, source: E9_4_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
