// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_6_5, E8_7, E8_7_6, E8_7_7, E8_7_8 } from "./handles.ts";
import { E13_6_4 } from "../../capabilities/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { LicenseUsageComputation } from "../../metamodel/owed-computations.ts";
import { LicenseUsage } from "../../metamodel/owed-records.ts";
import { ItAgent } from "../../metamodel/owed-roles.ts";
import { ConnectionAdded, DeviceBought, ReleaseDeployed } from "../../metamodel/owed-triggers.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20914, name: "Manage infrastructure resource administration"
// APQC PCF 8.0, element 20914, definition: "Managing the resources required for administration of IT infrastructure. Manage the IT inventory and assets. Take care of the organization's IT resource capacity."
export const e8_7_7: Element = {
  id: "8.7.7", level: 3, parent: E8_7,
  pcf_id: 20914,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("administrate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ConfigurationItem, type: "stored", place: "inside" },
    { record: LicenseUsage, type: "computed", place: "inside", by: LicenseUsageComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ReleaseDeployed },
    { kind: "event", ref: DeviceBought },
    { kind: "event", ref: ConnectionAdded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E13_6_4,"kind":"mechanism"},{"to":E5_3_4,"kind":"mechanism"},{"to":E8_6_5,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20915, name: "Manage infrastructure configuration"
// APQC PCF 8.0, element 20915, definition: "Identifying and tracking individual configuration items, documenting functional capabilities and interdependencies of IT infrastructure. Determining the gaps and needs in order to enhance existing infrastructure configuration."
export const e8_7_7_1: Element = {
  id: "8.7.7.1", level: 4, parent: E8_7_7,
  pcf_id: 20915,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.36), content: proposed("configurate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("enhance existing infrastructure configuration", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20916, name: "Perform infrastructure component maintenance"
// APQC PCF 8.0, element 20916, definition: "Evaluating and maintaining all aspects of infrastructure component maintenance. Ensure that all components of an IT infrastructure are functioning properly as per the expectation. Maintenance includes all preventative, routine, and corrective measures."
export const e8_7_7_2: Element = {
  id: "8.7.7.2", level: 4, parent: E8_7_7,
  pcf_id: 20916,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConfigurationItem, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20917, name: "Install/configure/upgrade infrastructure components"
// APQC PCF 8.0, element 20917, definition: "Installing/configuring/upgrading all the components required for operational activities within IT infrastructure. Ensure that all components of an IT infrastructure are functioning properly and updated to latest version/technology."
export const e8_7_7_3: Element = {
  id: "8.7.7.3", level: 4, parent: E8_7_7,
  pcf_id: 20917,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("install", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20918, name: "Maintain IT asset records"
// APQC PCF 8.0, element 20918, definition: "Maintaining the complete list of IT items or resources available with the organization with the details on date of purchase, licenses, deployment and SLAs."
export const e8_7_7_4: Element = {
  id: "8.7.7.4", level: 4, parent: E8_7_7,
  pcf_id: 20918,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 20919, name: "Administer IT licenses/user agreements"
// APQC PCF 8.0, element 20919, definition: "Administering and overseeing the terms and policies associated with licensing the IT intellectual property. Create and manage the policies and terms governing the possible granting of a license to any external agent. Demarcate a clear framework that governs the licensing of any patents or copyrights held by the organization."
export const e8_7_7_5: Element = {
  id: "8.7.7.5", level: 4, parent: E8_7_7,
  pcf_id: 20919,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("agree", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ConfigurationItem, type: "stored", place: "inside" },
    { record: LicenseUsage, type: "computed", place: "inside", by: LicenseUsageComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20920, name: "Provide IT infrastructure service and capabilities"
// APQC PCF 8.0, element 20920, definition: "Providing all the infrastructure services and capabilities required for operational activities within the IT function supporting overall business objectives."
export const e8_7_7_6: Element = {
  id: "8.7.7.6", level: 4, parent: E8_7_7,
  pcf_id: 20920,
  verb: { generic: hole("not derived yet"), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConfigurationItem, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
