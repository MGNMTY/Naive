import { E9_4_1, E9_4_1_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapitalInvestmentPolicyControl, CapitalJustification, CapitalJustificationComputation, CapitalProjectDecision, FinanceAgent } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 10847, name: "Conduct financial justification for project approval"
// APQC PCF 8.0, element 10847, definition: "Reviewing all project business cases in order to substantiate projected financial gains. Validate any project's business case. Juxtapose the benefits derived from moving a project forward against the associated costs."
// Ours, printed from the slots below, name: "Make the assessment of the money a proposed project would earn back"
// Ours, printed from the slots below, definition: "Make the assessment of the money a proposed project would earn back, so that whether the money a proposed project would earn back is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record, the fixed asset record and the lease record. It is held against the policy record and the goal record. The evidence is stated by the project record and the forecast record. What was found is stated by capital justification, which activity 9.4.1.4 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the capital project decision. It starts when the policy record is written. It reads the project, fixed asset, lease, forecast, policy, risk and goal records. It is held to the capital investment policy record. The finance agent performs it. It computes capital justification."
export const e9_4_1_4: Element = {
  id: "9.4.1.4", level: 4, parent: E9_4_1,
  pcf_id: 10847,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the money a proposed project would earn back" }, {
    of: proposed([{ record: Project }, { record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    against: proposed([{ record: Policy }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Forecast }], TEMPLATE_DRAFT),
    found: proposed({ computed: CapitalJustificationComputation, from: E9_4_1_4 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ decision: CapitalProjectDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CapitalJustification, type: "computed", place: "inside", by: CapitalJustificationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CapitalInvestmentPolicyControl, source: E9_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("substantiate projected financial gains", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
