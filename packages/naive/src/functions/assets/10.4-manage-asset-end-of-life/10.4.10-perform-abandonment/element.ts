import { BUSINESS } from "../../../../core/element-id.ts";
import { E10, E10_4 } from "../../handles.ts";
import { E9_3_3 } from "../../../finance/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetsAgent, EndLeaseDecision, HandoverPackDocument, LeasesRestorationAndHandoverTermsControl, MonitoringObligationRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AccessGrant } from "../../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Permit } from "../../../../records/types/permit.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SiteClosure } from "../../../../records/types/site-closure.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

const SiteExitDecided = owed("site-exit-decided", "trigger", "an event with no module yet", "the founder decides to leave a site");

// APQC PCF 8.0, element 21582, name: "Perform abandonment"
// APQC PCF 8.0, element 21582, definition: "Planning and performing abandonment activities. Whether facilities or equipment, ensure assets to be abandoned are safe, secure, and meet all legal, regulatory, and social/environmental responsibilities."
// Ours, printed from the slots below, name: "Carry out the project for leaving a site for good"
// Ours, printed from the slots below, definition: "Carry out the project for leaving a site for good, so that leaving a site for good is finished once, on time, for what was agreed. What it makes is stated by the lease record and the handover pack record. What is in it and out of it is stated by the lease record and the obligation record. When it starts and ends is stated by the lease record and the work order record. The money and hours it may use are stated by the work order record. Who works on it is stated by the work order record. What could stop it is stated by the risk record. The result is accepted only by the end lease decision. It starts when the founder decides to leave a site. It reads the lease, fixed asset, access grant, obligation, risk and permit records. It is held to the lease's restoration and handover terms and decision rights records. The assets agent performs it. It writes the lease, work order, access grant, fixed asset, site closure and request records. It records the end lease decision. It raises a monitoring obligation request. It compiles handover pack."
export const e10_4_10: Element = {
  id: "10.4.10", level: 3, parent: E10_4,
  pcf_id: 21582,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Lease, words: "leaving a site for good" }, {
    result: proposed([{ record: Lease }, { record: HandoverPackDocument }], TEMPLATE_DRAFT),
    scope: proposed([{ record: Lease }, { record: Obligation }], TEMPLATE_DRAFT),
    dates: proposed([{ record: Lease }, { record: WorkOrder }], TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    people: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ decision: EndLeaseDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Lease, type: "stored", place: "inside" },
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: AccessGrant, type: "stored", place: "inside" },
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: HandoverPackDocument, type: "compiled", place: "inside" },
    { record: MonitoringObligationRequest, type: "stored", place: "inside" },
    { record: EndLeaseDecision, type: "stored", place: "inside" },
    { record: SiteClosure, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Permit, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: LeasesRestorationAndHandoverTermsControl, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: SiteExitDecided }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
