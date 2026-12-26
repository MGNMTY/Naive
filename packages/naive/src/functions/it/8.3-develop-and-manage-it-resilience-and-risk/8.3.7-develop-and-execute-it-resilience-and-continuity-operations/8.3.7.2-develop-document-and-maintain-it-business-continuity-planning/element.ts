import { E8_3_7, E8_3_7_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContinuityPlanRequest, ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { CrisisArrangement } from "../../../../../records/types/crisis-arrangement.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";

// APQC PCF 8.0, element 20751, name: "Develop, document, and maintain IT business continuity planning"
// APQC PCF 8.0, element 20751, definition: "Develop, document, and maintain plans to ensure uninterrupted operations of critical IT services (for example, ransomware recovery). Determine resources such as specialized personnel, equipment, support infrastructure, third-party access, legal and financial aspects."
// Ours, printed from the slots below, name: "Keep the plan for bringing critical IT services back after a disaster"
// Ours, printed from the slots below, definition: "Keep the plan for bringing critical IT services back after a disaster, so that those who work on bringing critical IT services back after a disaster reach one result by a date, and each knows their part. The result it is meant to reach is stated by the continuity plan record. The work that gets there is stated by a continuity plan request that activity 8.3.7.2 raises. Who does each part is stated by the continuity plan record. By when each part is done is stated by the continuity plan record. The money and hours it may use are stated by nothing, because a continuity plan names no money and no hours. What it takes for granted is stated by the continuity plan record. Whether it is on course is seen from the continuity plan record. It is approved only by the decision rights record. It starts when a release is deployed or a continuity exercise falls due. It reads the continuity plan, supplier, connection, service and configuration item records. The IT agent performs it. It writes the crisis arrangement and request records. It raises a continuity plan request."
export const e8_3_7_2: Element = {
  id: "8.3.7.2", level: 4, parent: E8_3_7,
  pcf_id: 20751,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ContinuityPlan, words: "bringing critical IT services back after a disaster" }, {
    result: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    work: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_7_2 }, TEMPLATE_DRAFT),
    who: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a continuity plan names no money and no hours" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    progress: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContinuityPlanRequest, type: "stored", place: "inside" },
    { record: CrisisArrangement, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure uninterrupted operations of critical IT services ( for example", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
