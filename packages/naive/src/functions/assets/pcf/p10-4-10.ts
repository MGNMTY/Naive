// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_4, E10_4_10 } from "./handles.ts";
import { E9_3_3 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { LeasesRestorationAndHandoverTermsControl } from "../../metamodel/owed-controls.ts";
import { EndLeaseDecision } from "../../metamodel/owed-decisions.ts";
import { HandoverPackDocument } from "../../metamodel/owed-documents.ts";
import { MonitoringObligationRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { SiteExitDecided } from "../../metamodel/owed-triggers.ts";
import { AccessGrant } from "../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 21582, name: "Perform abandonment"
// APQC PCF 8.0, element 21582, definition: "Planning and performing abandonment activities. Whether facilities or equipment, ensure assets to be abandoned are safe, secure, and meet all legal, regulatory, and social/environmental responsibilities."
export const e10_4_10: Element = {
  id: "10.4.10", level: 3, parent: E10_4,
  pcf_id: 21582,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("abandon", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 13131, name: "Demolish and secure"
// APQC PCF 8.0, element 13131, definition: "Demolishing and securing asset and resulting parts/debris."
export const e10_4_10_1: Element = {
  id: "10.4.10.1", level: 4, parent: E10_4_10,
  pcf_id: 13131,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("demolish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_4_10 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 13132, name: "Restore site"
// APQC PCF 8.0, element 13132, definition: "Performing remediation or restoration activities."
export const e10_4_10_2: Element = {
  id: "10.4.10.2", level: 4, parent: E10_4_10,
  pcf_id: 13132,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("restore", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19465, name: "Monitor site for duration of time required by regulators"
// APQC PCF 8.0, element 19465, definition: "Managing and reporting site status. Align efforts to all legal, regulatory and social/environmental responsibilities."
export const e10_4_10_3: Element = {
  id: "10.4.10.3", level: 4, parent: E10_4_10,
  pcf_id: 19465,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MonitoringObligationRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 13133, name: "Prepare handover to new operator or landowner"
// APQC PCF 8.0, element 13133, definition: "Supporting handover to new operator or landowner. Include proper documentation on asset history and current state to enable orderly transition."
export const e10_4_10_4: Element = {
  id: "10.4.10.4", level: 4, parent: E10_4_10,
  pcf_id: 13133,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("enable orderly transition", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
