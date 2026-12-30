import { BUSINESS } from "../../../../core/element-id.ts";
import { E9, E9_4, E9_4_1_3, E9_4_1_4 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapitalInvestmentPolicyControl, CapitalJustification, CapitalJustificationComputation, CapitalProjectDecision, FinanceAgent, OpenProjectRequest, ProjectProposed } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";

const AssetPurchaseProposed = owed("asset-purchase-proposed", "trigger", "an event with no module yet", "an asset purchase is proposed");

// APQC PCF 8.0, element 10751, name: "Perform capital planning and project approval"
// APQC PCF 8.0, element 10751, definition: "Preparing a project finance report to solicit approvals in capital projects. Prepare budgets for projects that require heavy investments. Report on project finances to solicit approvals from management."
// Ours, printed from the slots below, name: "Make the decision about which large projects and asset purchases to pay for"
// Ours, printed from the slots below, definition: "Make the decision about which large projects and asset purchases to pay for, so that the choice about which large projects and asset purchases to pay for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the capital project decision. What could be chosen is stated by the project record. The options are judged by the policy record and the goal record. What is known about each option is stated by capital justification, which activity 9.4.1.4 computes, the forecast record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the budget record and a request to open project that activity 9.4.1.3 raises. It starts when a project is proposed or an asset purchase is proposed. It reads the project, fixed asset, lease, goal, strategic initiative, budget, forecast and risk records. It is held to the capital investment policy and decision rights records. The finance agent performs it. It writes the decision record, budget, policy and request records. It computes capital justification."
export const e9_4_1: Element = {
  id: "9.4.1", level: 3, parent: E9_4,
  pcf_id: 10751,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Project, words: "which large projects and asset purchases to pay for" }, {
    question: proposed({ decision: CapitalProjectDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: Project }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Policy }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: CapitalJustificationComputation, from: E9_4_1_4 }, { record: Forecast }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Budget }, { request: OpenProjectRequest, raised_by: E9_4_1_3 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Budget, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: CapitalJustification, type: "computed", place: "inside", by: CapitalJustificationComputation },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: CapitalInvestmentPolicyControl, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProjectProposed },
    { kind: "event", ref: AssetPurchaseProposed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to solicit approvals in capital projects", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
