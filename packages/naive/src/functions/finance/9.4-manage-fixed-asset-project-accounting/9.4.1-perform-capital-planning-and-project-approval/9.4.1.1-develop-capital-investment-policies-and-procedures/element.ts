import { E9_4_1, E9_4_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate, ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapitalProjectDecision, CapitalProjectSpendComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 10844, name: "Develop capital investment policies and procedures"
// APQC PCF 8.0, element 10844, definition: "Creating procedures and policies to follow for investing in capital projects. Create rules and regulations regarding large investment plans, which require in- depth forecasting for expenditure and revenue."
// Ours, printed from the slots below, name: "Write the policy on putting money into large projects and assets"
// Ours, printed from the slots below, definition: "Write the policy on putting money into large projects and assets, so that every case of putting money into large projects and assets is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the capital project decision and capital project spend, which activity 9.4.2.3 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for putting money into large projects and assets, so that putting money into large projects and assets comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the project record, the fixed asset record, the lease record and the forecast record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the capital project decision and the budget record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when a project is proposed or an asset purchase is proposed. It reads the goal and forecast records. It is held to the capital investment policy and decision rights records. The finance agent performs it. It writes the policy record."
export const e9_4_1_1: Element = {
  id: "9.4.1.1", level: 4, parent: E9_4_1,
  pcf_id: 10844,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Project, words: "putting money into large projects and assets" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ decision: CapitalProjectDecision }, { computed: CapitalProjectSpendComputation, from: E9_4_2_3 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Project, words: "putting money into large projects and assets" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed([{ record: Project }, { record: FixedAsset }, { record: Lease }, { record: Forecast }], TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed([{ decision: CapitalProjectDecision }, { record: Budget }], TEMPLATE_DRAFT),
      watched: proposed({ record: Process }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
