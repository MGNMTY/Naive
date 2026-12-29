import { E10_4_10 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, EndLeaseDecision, HandoverPackDocument, LeasesRestorationAndHandoverTermsControl } from "../../../../shared/owed.ts";
import { AccessGrant } from "../../../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { SiteClosure } from "../../../../../records/types/site-closure.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 13133, name: "Prepare handover to new operator or landowner"
// APQC PCF 8.0, element 13133, definition: "Supporting handover to new operator or landowner. Include proper documentation on asset history and current state to enable orderly transition."
// Ours, printed from the slots below, name: "Carry out the process for handing a site over to its owner or its next user"
// Ours, printed from the slots below, definition: "Carry out the process for handing a site over to its owner or its next user, so that handing a site over to its owner or its next user comes out the same way each time, whoever does the work. What starts it is stated by the end lease decision. What it takes in is stated by the lease record, the fixed asset record, the access grant record and the work order record. The steps are stated by nothing, because no record writes the steps down. The rules it is held to are stated by the lease record and the decision rights record. What comes out is stated by the handover pack record, the lease record and the access grant record. Whether it goes right is seen from the access grant record. Who answers for it is stated by the decision rights record. It starts when the work order record is written. It reads the lease, fixed asset, access grant and work order records. It is held to the lease's restoration and handover terms and decision rights records. The assets agent performs it. It writes the fixed asset, lease, access grant and site closure records. It records the end lease decision. It compiles handover pack."
export const e10_4_10_4: Element = {
  id: "10.4.10.4", level: 4, parent: E10_4_10,
  pcf_id: 13133,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Lease, words: "handing a site over to its owner or its next user" }, {
    start: proposed({ decision: EndLeaseDecision }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Lease }, { record: FixedAsset }, { record: AccessGrant }, { record: WorkOrder }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record writes the steps down" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Lease }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: HandoverPackDocument }, { record: Lease }, { record: AccessGrant }], TEMPLATE_DRAFT),
    watched: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: Lease, type: "stored", place: "inside" },
    { record: AccessGrant, type: "stored", place: "inside" },
    { record: HandoverPackDocument, type: "compiled", place: "inside" },
    { record: EndLeaseDecision, type: "stored", place: "inside" },
    { record: SiteClosure, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: LeasesRestorationAndHandoverTermsControl, source: E10_4_10 },
    { ref: DecisionRights, source: E10_4_10 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enable orderly transition", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
