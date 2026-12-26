import { E8_3_7, E8_3_7_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ContinuityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContinuityPlanRequest, ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";

// APQC PCF 8.0, element 20755, name: "Execute recurring IT business operations continuity"
// APQC PCF 8.0, element 20755, definition: "Implement regular resources supporting uninterrupted operations of critical IT services."
// Ours, printed from the slots below, name: "Rehearse the continuity of the daily work that depends on IT"
// Ours, printed from the slots below, definition: "Rehearse the continuity of the daily work that depends on IT, so that the daily work that depends on IT keeps going, or comes back in time, when something breaks. What must not stop is stated by the continuity plan record. What could stop it is stated by the connection record. How long it may stop is stated by the continuity plan record. How it is brought back is stated by the continuity plan record. It is set in motion by nothing, because no record names who may say that an IT recovery has begun. That it works is shown by a continuity plan request that activity 8.3.7.6 raises. It starts when a release is deployed or a continuity exercise falls due. It reads the continuity plan, connection and configuration item records. The IT agent performs it. It writes the request record. It raises a continuity plan request."
export const e8_3_7_6: Element = {
  id: "8.3.7.6", level: 4, parent: E8_3_7,
  pcf_id: 20755,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.53), content: proposed("rehearse", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: ContinuityPlan, words: "the daily work that depends on IT" }, {
    vital: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    threats: proposed({ record: Connection }, TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record names who may say that an IT recovery has begun" }, TEMPLATE_DRAFT),
    tested: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_7_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContinuityPlanRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
