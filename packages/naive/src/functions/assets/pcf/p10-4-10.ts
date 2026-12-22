// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_4, E10_4_10, E10_4_10_3 } from "./handles.ts";
import { E9_3_3 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ObligationTemplate, ProcessTemplate, ProjectTemplate } from "../../metamodel/head-nouns.ts";
import { AccessGrant } from "../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LeasesRestorationAndHandoverTermsControl = owed("leases-restoration-and-handover-terms", "control", "a rule the function views name, with no module yet", "lease's restoration and handover terms");
const EndLeaseDecision = owed("end-lease", "decision", "a decision kind with no module yet", "end lease");
const HandoverPackDocument = owed("handover-pack", "document-kind", "a document kind with no module yet", "handover pack");
const MonitoringObligationRequest = owed("monitoring-obligation", "request", "a request kind with no module yet", "monitoring obligation");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const SiteExitDecided = owed("site-exit-decided", "trigger", "an event with no module yet", "the founder decides to leave a site");

// APQC PCF 8.0, element 21582, name: "Perform abandonment"
// APQC PCF 8.0, element 21582, definition: "Planning and performing abandonment activities. Whether facilities or equipment, ensure assets to be abandoned are safe, secure, and meet all legal, regulatory, and social/environmental responsibilities."
// Ours, printed from the slots below, name: "Carry out the project for leaving a site for good"
// Ours, printed from the slots below, definition: "Carry out the project for leaving a site for good, so that leaving a site for good is finished once, on time, for what was agreed. What it makes is stated by the lease record and the handover pack record. What is in it and out of it is stated by the lease record and the obligation record. When it starts and ends is stated by the lease record and the work order record. The money and hours it may use are stated by the work order record. Who works on it is stated by the work order record. What could stop it is stated by the risk record. The result is accepted only by the end lease decision. It starts when the founder decides to leave a site. It reads the lease, fixed asset, access grant, obligation and risk records. It is held to the lease's restoration and handover terms and decision rights records. The assets agent performs it. It writes the lease, work order, access grant and fixed asset records. It records the end lease decision. It raises a monitoring obligation request. It compiles handover pack."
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
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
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

// APQC PCF 8.0, element 13131, name: "Demolish and secure"
// APQC PCF 8.0, element 13131, definition: "Demolishing and securing asset and resulting parts/debris."
// Ours, printed from the slots below, name: "Carry out the project for clearing a site and making it safe"
// Ours, printed from the slots below, definition: "Carry out the project for clearing a site and making it safe, so that clearing a site and making it safe is finished once, on time, for what was agreed. What it makes is stated by the work order record. What is in it and out of it is stated by the work order record. When it starts and ends is stated by the work order record. The money and hours it may use are stated by the work order record. Who works on it is stated by the work order record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the founder decides to leave a site. It reads the fixed asset and risk records. It is held to the decision rights record. The assets agent performs it. It writes the work order record."
export const e10_4_10_1: Element = {
  id: "10.4.10.1", level: 4, parent: E10_4_10,
  pcf_id: 13131,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkOrder, words: "clearing a site and making it safe" }, {
    result: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    scope: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    dates: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    people: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_4_10 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 13132, name: "Restore site"
// APQC PCF 8.0, element 13132, definition: "Performing remediation or restoration activities."
// Ours, printed from the slots below, name: "Carry out the project for putting a site back as the lease or the law requires"
// Ours, printed from the slots below, definition: "Carry out the project for putting a site back as the lease or the law requires, so that putting a site back as the lease or the law requires is finished once, on time, for what was agreed. What it makes is stated by the lease record and the obligation record. What is in it and out of it is stated by the work order record. When it starts and ends is stated by the work order record and the lease record. The money and hours it may use are stated by the work order record. Who works on it is stated by the work order record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the founder decides to leave a site. It reads the lease and obligation records. It is held to the lease's restoration and handover terms and decision rights records. The assets agent performs it. It writes the work order record."
export const e10_4_10_2: Element = {
  id: "10.4.10.2", level: 4, parent: E10_4_10,
  pcf_id: 13132,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkOrder, words: "putting a site back as the lease or the law requires" }, {
    result: proposed([{ record: Lease }, { record: Obligation }], TEMPLATE_DRAFT),
    scope: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    dates: proposed([{ record: WorkOrder }, { record: Lease }], TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    people: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Lease, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: LeasesRestorationAndHandoverTermsControl, source: E10_4_10 },
    { ref: DecisionRights, source: E10_4_10 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19465, name: "Monitor site for duration of time required by regulators"
// APQC PCF 8.0, element 19465, definition: "Managing and reporting site status. Align efforts to all legal, regulatory and social/environmental responsibilities."
// Ours, printed from the slots below, name: "Keep the obligations on a site the business has left but must still watch"
// Ours, printed from the slots below, definition: "Keep the obligations on a site the business has left but must still watch, so that the business does what it must about a site the business has left but must still watch, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record and a monitoring obligation request that activity 10.4.10.3 raises. That it was kept is shown by the obligation record. What follows when it is not kept is stated by the obligation record. It starts when the founder decides to leave a site. It reads the obligation record. It is held to the lease's restoration and handover terms and decision rights records. The assets agent performs it. It raises a monitoring obligation request."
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
  outputs: proposed([{ record: MonitoringObligationRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 13133, name: "Prepare handover to new operator or landowner"
// APQC PCF 8.0, element 13133, definition: "Supporting handover to new operator or landowner. Include proper documentation on asset history and current state to enable orderly transition."
// Ours, printed from the slots below, name: "Carry out the process for handing a site over to its owner or its next user"
// Ours, printed from the slots below, definition: "Carry out the process for handing a site over to its owner or its next user, so that handing a site over to its owner or its next user comes out the same way each time, whoever does the work. What starts it is stated by the end lease decision. What it takes in is stated by the lease record, the fixed asset record, the access grant record and the work order record. The steps are stated by nothing, because no record writes the steps down. The rules it is held to are stated by the lease record and the decision rights record. What comes out is stated by the handover pack record, the lease record and the access grant record. Whether it goes right is seen from the access grant record. Who answers for it is stated by the decision rights record. It starts when the work order record is written. It reads the lease, fixed asset, access grant and work order records. It is held to the lease's restoration and handover terms and decision rights records. The assets agent performs it. It writes the fixed asset, lease and access grant records. It records the end lease decision. It compiles handover pack."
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
