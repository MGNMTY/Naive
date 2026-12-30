import { E10_4_10, E10_4_10_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ObligationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, MonitoringObligationRequest } from "../../../../shared/owed.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Permit } from "../../../../../records/types/permit.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 19465, name: "Monitor site for duration of time required by regulators"
// APQC PCF 8.0, element 19465, definition: "Managing and reporting site status. Align efforts to all legal, regulatory and social/environmental responsibilities."
// Ours, printed from the slots below, name: "Keep the obligations on a site the business has left but must still watch"
// Ours, printed from the slots below, definition: "Keep the obligations on a site the business has left but must still watch, so that the business does what it must about a site the business has left but must still watch, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record and a monitoring obligation request that activity 10.4.10.3 raises. That it was kept is shown by the obligation record. What follows when it is not kept is stated by the obligation record. It starts when the founder decides to leave a site. It reads the obligation, permit and lease records. It is held to the lease's restoration and handover terms and decision rights records. The assets agent performs it. It writes the request record. It raises a monitoring obligation request."
export const e10_4_10_3: Element = {
  id: "10.4.10.3", level: 4, parent: E10_4_10,
  pcf_id: 19465,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "a site the business has left but must still watch" }, {
    says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { request: MonitoringObligationRequest, raised_by: E10_4_10_3 }], TEMPLATE_DRAFT),
    shown: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MonitoringObligationRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Permit, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
