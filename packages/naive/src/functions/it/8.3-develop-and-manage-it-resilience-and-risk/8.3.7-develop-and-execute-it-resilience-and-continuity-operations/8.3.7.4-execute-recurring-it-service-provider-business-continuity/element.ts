import { E8_3_7, E8_3_7_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ContinuityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContinuityPlanRequest, ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20753, name: "Execute recurring IT service provider business continuity"
// APQC PCF 8.0, element 20753, definition: "Review and implement resources (including external parties) necessary to support uninterrupted operations of critical IT services."
// Ours, printed from the slots below, name: "Rehearse the continuity of each IT service that a supplier runs for the business"
// Ours, printed from the slots below, definition: "Rehearse the continuity of each IT service that a supplier runs for the business, so that each IT service that a supplier runs for the business keeps going, or comes back in time, when something breaks. What must not stop is stated by the connection record. What could stop it is stated by the connection record. How long it may stop is stated by the continuity plan record. How it is brought back is stated by the continuity plan record. It is set in motion by nothing, because no record names who may say that an IT recovery has begun. That it works is shown by a continuity plan request that activity 8.3.7.4 raises. It starts when a release is deployed or a continuity exercise falls due. It reads the continuity plan, supplier and connection records. The IT agent performs it. It writes the request record. It raises a continuity plan request."
export const e8_3_7_4: Element = {
  id: "8.3.7.4", level: 4, parent: E8_3_7,
  pcf_id: 20753,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.56), content: proposed("rehearse", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: Supplier, words: "each IT service that a supplier runs for the business" }, {
    vital: proposed({ record: Connection }, TEMPLATE_DRAFT),
    threats: proposed({ record: Connection }, TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record names who may say that an IT recovery has begun" }, TEMPLATE_DRAFT),
    tested: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_7_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContinuityPlanRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support uninterrupted operations of critical IT services", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
