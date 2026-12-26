import { E10_2_2, E10_2_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ApproveBuildDecision, AssetsAgent, CapitalPlan, ConstructionProgressComputation } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 19220, name: "Develop construction strategy"
// APQC PCF 8.0, element 19220, definition: "Developing a strategy to perform asset construction. Assure that timelines, regulations, and resources are on task and on budget."
// Ours, printed from the slots below, name: "Write the plan for carrying out a build, step by step"
// Ours, printed from the slots below, definition: "Write the plan for carrying out a build, step by step, so that those who work on carrying out a build, step by step reach one result by a date, and each knows their part. The result it is meant to reach is stated by the capital plan record. The work that gets there is stated by the construction plan record. Who does each part is stated by the construction plan record. By when each part is done is stated by the construction plan record. The money and hours it may use are stated by the capital plan record. What it takes for granted is stated by the supplier record and the risk record. Whether it is on course is seen from construction progress, which activity 10.2.4.1 computes. It is approved only by the approve build decision. It starts when a capital plan line needs something built, fitted out or modified or a request from Plan facility needs something built, fitted out or modified. It reads the capital plan, lease, supplier, risk and maintenance plan records. It is held to the building codes and the permits the authority sets and decision rights records. The assets agent performs it. It writes the construction plan and decision record records."
export const e10_2_2_1: Element = {
  id: "10.2.2.1", level: 4, parent: E10_2_2,
  pcf_id: 19220,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ConstructionPlan, words: "carrying out a build, step by step" }, {
    result: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Supplier }, { record: Risk }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ConstructionProgressComputation, from: E10_2_4_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ decision: ApproveBuildDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ConstructionPlan, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Risk, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
