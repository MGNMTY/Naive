// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_6, E8_6_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { ApprovedChangeWindowOpened } from "../../metamodel/owed-triggers.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20848, name: "Implement technology solutions"
// APQC PCF 8.0, element 20848, definition: "Deploy the identified solutions for information technology important for healthy business operations. Confirm status and operational availability of IT resources. Perform testing and distribution of change. Execute roll-back protocol if necessary."
export const e8_6_4: Element = {
  id: "8.6.4", level: 3, parent: E8_6,
  pcf_id: 20848,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.67), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SoftwareRelease, type: "stored", place: "inside" },
    { record: Connection, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: ApprovedChangeWindowOpened }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20849, name: "Confirm hardware/software operational status"
// APQC PCF 8.0, element 20849, definition: "Confirm if hardware/software are operating as per the expectation."
export const e8_6_4_1: Element = {
  id: "8.6.4.1", level: 4, parent: E8_6_4,
  pcf_id: 20849,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.62), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20850, name: "Confirm operational availability"
// APQC PCF 8.0, element 20850, definition: "Confirm if operational activities of IT services could be performed."
export const e8_6_4_2: Element = {
  id: "8.6.4.2", level: 4, parent: E8_6_4,
  pcf_id: 20850,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20851, name: "Execute internal IT implementation plan"
// APQC PCF 8.0, element 20851, definition: "Executing IT implementation plan to make the IT services and solutions available for internal use."
export const e8_6_4_3: Element = {
  id: "8.6.4.3", level: 4, parent: E8_6_4,
  pcf_id: 20851,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.42), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to make the IT services and solutions available for internal use", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20852, name: "Confirm implementation completion"
// APQC PCF 8.0, element 20852, definition: "Confirming the completion of IT implementation."
export const e8_6_4_4: Element = {
  id: "8.6.4.4", level: 4, parent: E8_6_4,
  pcf_id: 20852,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20853, name: "Implement software change/release"
// APQC PCF 8.0, element 20853, definition: "Executing changes in software and services as per change/release schedule."
export const e8_6_4_5: Element = {
  id: "8.6.4.5", level: 4, parent: E8_6_4,
  pcf_id: 20853,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20854, name: "Perform post-installation testing"
// APQC PCF 8.0, element 20854, definition: "Perform testing after installation to confirm expected performance is met."
export const e8_6_4_6: Element = {
  id: "8.6.4.6", level: 4, parent: E8_6_4,
  pcf_id: 20854,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("installation to confirm expected performance is met", DEFINITION_CUE, 0.81, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20855, name: "Distribute software components network-wide"
// APQC PCF 8.0, element 20855, definition: "Distributing and implementing the release of changed IT solutions. Administer, implement, and install the releases onto internal systems. Provide methods for installing releases on client users."
export const e8_6_4_7: Element = {
  id: "8.6.4.7", level: 4, parent: E8_6_4,
  pcf_id: 20855,
  verb: { generic: hole("not derived yet"), content: proposed("distribute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20856, name: "Verify change/release implementation success"
// APQC PCF 8.0, element 20856, definition: "Confirming that the release has met expectations."
export const e8_6_4_8: Element = {
  id: "8.6.4.8", level: 4, parent: E8_6_4,
  pcf_id: 20856,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("verify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20857, name: "Execute roll-back plan"
// APQC PCF 8.0, element 20857, definition: "Execution of plan to return to the previous operating state if the change/release impedes operational expectations."
export const e8_6_4_9: Element = {
  id: "8.6.4.9", level: 4, parent: E8_6_4,
  pcf_id: 20857,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
