// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2_3, E2_3_3, E2_3_3_4 } from "./handles.ts";
import { E10_1_4 } from "../../assets/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { InitialRunMonitoringComputation } from "../../metamodel/owed-computations.ts";
import { VenturePhaseControl } from "../../metamodel/owed-controls.ts";
import { LaunchReadinessDecision } from "../../metamodel/owed-decisions.ts";
import { InitialRunMonitoring, WorkItem } from "../../metamodel/owed-records.ts";
import { ChangeRequest, PrepareDeliveryRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ProductsAgent } from "../../metamodel/owed-roles.ts";
import { ContinueDecidedAndVersionCommitted } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { VersionScope } from "../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 19997, name: "Prepare for production/service delivery"
// APQC PCF 8.0, element 19997, definition: "Devising business plans and procedures for manufacturing/operations/production and delivery of services offered by the organization. Further in general terms the total amount of output that the manufacturing department is responsible to produce for each period."
export const e2_3_3: Element = {
  id: "2.3.3", level: 3, parent: E2_3,
  pcf_id: 19997,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: LaunchReadinessDecision, type: "stored", place: "inside" },
    { record: InitialRunMonitoring, type: "computed", place: "inside", by: InitialRunMonitoringComputation },
    { record: PrepareDeliveryRequest, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: VersionScope, place: "inside" },
    { record: Bug, place: "inside" },
    { record: WorkItem, place: "inside" },
    { record: Process, place: "inside" },
    { record: Connection, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ContinueDecidedAndVersionCommitted }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10099, name: "Design and obtain necessary capabilities/materials and equipment"
// APQC PCF 8.0, element 10099, definition: "Developing and/or sourcing the essential machinery needed for creating purpose-built processes, as well as the raw materials, to produce the new products/services. Either design the equipment and materials needed internally, or source from external vendors. Obtain the feedstock or raw materials needed to prepare the finished products, as well as the machinery - hardware and software - needed to arrange production lines, factory operations, assemblies, and manufacturing processes. Revisit the technologies that underpin the new or revised products/services in order to source the right equipment and materials."
export const e2_3_3_1: Element = {
  id: "2.3.3.1", level: 4, parent: E2_3_3,
  pcf_id: 10099,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PrepareDeliveryRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: VersionScope, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to arrange production lines", DEFINITION_CUE, 0.7, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10097, name: "Identify requirements for changes to manufacturing/delivery processes"
// APQC PCF 8.0, element 10097, definition: "Identifying any changes that need to be effectuated in the organization's internal processes for manufacturing, and delivering the newly developed products/services. Determine if any changes need to be made to the production and distribution processes, in light of the new products/services. Begin production process planning. Prepare for factory layout planning. Generate shop-floor instructions and changes to the supply chain."
export const e2_3_3_2: Element = {
  id: "2.3.3.2", level: 4, parent: E2_3_3,
  pcf_id: 10097,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.58), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: VersionScope, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11418, name: "Request engineering/process change"
// APQC PCF 8.0, element 11418, definition: "Requesting changes in the production and/or delivery operations for processing the new or revised products/services. Rectify any problems identified in the manufacturing or delivery processes (through Monitor production runs [11417]). Seek changes in components, repair machinery, optimize production lines, and tweak factory assemblies through a formal notice to the concerned division, known as an engineering change order."
export const e2_3_3_3: Element = {
  id: "2.3.3.3", level: 4, parent: E2_3_3,
  pcf_id: 11418,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("request", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Bug, place: "inside" },
    { record: InitialRunMonitoring, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10100, name: "Install and validate production/service delivery process"
// APQC PCF 8.0, element 10100, definition: "Finalizing production process or methodology. Install and initiate the production process to manufacture the new products, using the equipment and machinery already assembled. In the case of new services, implement delivery processes and methodologies. Validate processes for the accuracy of their operation and proper functioning."
export const e2_3_3_4: Element = {
  id: "2.3.3.4", level: 4, parent: E2_3_3,
  pcf_id: 10100,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("install", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: PrepareDeliveryRequest, type: "stored", place: "inside" },
    { record: InitialRunMonitoring, type: "computed", place: "inside", by: InitialRunMonitoringComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: Process, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11417, name: "Monitor initial production runs"
// APQC PCF 8.0, element 11417, definition: "Regularly monitoring production runs of the production and/or delivery operations."
export const e2_3_3_4_1: Element = {
  id: "2.3.3.4.1", level: 5, parent: E2_3_3_4,
  pcf_id: 11417,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: InitialRunMonitoring, type: "computed", place: "inside", by: InitialRunMonitoringComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19998, name: "Validate launch procedures"
// APQC PCF 8.0, element 19998, definition: "Verifying the measures/processes/techniques through systems and tools involved in the introduction of products and services."
export const e2_3_3_5: Element = {
  id: "2.3.3.5", level: 4, parent: E2_3_3,
  pcf_id: 19998,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("validate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LaunchReadinessDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: WorkItem, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: InitialRunMonitoring, place: "inside" },
    { record: PrepareDeliveryRequest, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E2_3_3 },
    { ref: VenturePhaseControl, source: E2_3_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
