import { E12_4_4, E12_4_4_1, E12_4_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BoundaryComplianceStatus, BoundaryComplianceStatusComputation, CloseTheGapRequest, ExternalRelationshipsAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11053, name: "Plan and initiate compliance program"
// APQC PCF 8.0, element 11053, definition: "Employing an internal system or process to identify and reduce the risk of breaching the Competition and Consumer Act 2010. Remedy any breach. Create a culture of compliance. Design compliance programs."
// Ours, printed from the slots below, name: "Make the plan for keeping what is owed to investors, lenders and agencies"
// Ours, printed from the slots below, definition: "Make the plan for keeping what is owed to investors, lenders and agencies, so that those who work on keeping what is owed to investors, lenders and agencies reach one result by a date, and each knows their part. The result it is meant to reach is stated by the obligation record. The work that gets there is stated by a request to close the gap that activity 12.4.4.1 raises. Who does each part is stated by the obligation record. By when each part is done is stated by the obligation record. The money and hours it may use are stated by nothing, because no record sets money or hours aside for this plan. What it takes for granted is stated by the risk record. Whether it is on course is seen from boundary compliance status, which activity 12.4.4.2 computes. It is approved only by the decision rights record. It starts when an occurrence of a meeting obligation falls due, such as the monthly or quarterly update or the annual meeting, a filing falls due or a period ends. It reads the obligation, risk and boundary compliance status records. The external relationships agent performs it. It raises a request to close the gap."
export const e12_4_4_1: Element = {
  id: "12.4.4.1", level: 4, parent: E12_4_4,
  pcf_id: 11053,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Obligation, words: "keeping what is owed to investors, lenders and agencies" }, {
    result: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    work: proposed({ request: CloseTheGapRequest, raised_by: E12_4_4_1 }, TEMPLATE_DRAFT),
    who: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    dates: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets money or hours aside for this plan" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Risk }, TEMPLATE_DRAFT),
    progress: proposed({ computed: BoundaryComplianceStatusComputation, from: E12_4_4_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CloseTheGapRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: BoundaryComplianceStatus, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify and reduce the risk of breaching the Competition and Consumer Act 2010", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
