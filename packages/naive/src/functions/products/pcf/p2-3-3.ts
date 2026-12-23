// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2_1_2_2, E2_3, E2_3_3, E2_3_3_1, E2_3_3_2, E2_3_3_3, E2_3_3_4, E2_3_3_4_1 } from "./handles.ts";
import { E10_1_4 } from "../../assets/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, ChangeTemplate, DecisionTemplate, PerformanceTemplate, ProcessTemplate, RequirementTemplate, ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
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
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const InitialRunMonitoringComputation = owed("initial-run-monitoring", "computation", "a computation with no module yet");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const LaunchReadinessDecision = owed("launch-readiness", "decision", "a decision kind with no module yet", "launch readiness");
const InitialRunMonitoring = owed("initial-run-monitoring", "record-type", "a derived record type with no module yet");
const WorkItem = owed("work-item", "record-type", "the function views name it; its schema is not built");
const ChangeAsked = owed("change", "request", "a request kind with no module yet", "change");
const LaunchRequest = owed("launch", "request", "a request kind with no module yet", "launch");
const PrepareDeliveryRequest = owed("prepare-delivery", "request", "a request kind with no module yet", "prepare delivery");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ContinueDecidedAndVersionCommitted = owed("continue-decided-and-version-committed", "trigger", "an event with no module yet", "the founder decided to continue after the market test, and a version scope is committed");

// APQC PCF 8.0, element 19997, name: "Prepare for production/service delivery"
// APQC PCF 8.0, element 19997, definition: "Devising business plans and procedures for manufacturing/operations/production and delivery of services offered by the organization. Further in general terms the total amount of output that the manufacturing department is responsible to produce for each period."
// Ours, printed from the slots below, name: "Build the capability for making and delivering a new product"
// Ours, printed from the slots below, definition: "Build the capability for making and delivering a new product, so that the business can do what making and delivering a new product asks of it when it is needed. What it lets the business do is stated by the version scope record and the product capability record. How well it can do it today is stated by initial run monitoring, which task 2.3.3.4.1 computes. How well it needs to is stated by the version scope record. It rests on the process record, the connection record, the fixed asset record and the supplier record. What the shortfall costs is stated by nothing, because no record says what it costs when the business cannot yet deliver a product. Who answers for it is stated by the process record. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the product capability, version scope, bug, work item, process, connection, fixed asset, supplier, purchase order, budget, support policy and software release records. It is held to the decision rights and venture phase records. The products agent performs it. It records the launch readiness decision. It raises a request to prepare delivery and a change request. It computes initial run monitoring."
export const e2_3_3: Element = {
  id: "2.3.3", level: 3, parent: E2_3,
  pcf_id: 19997,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: VersionScope, words: "making and delivering a new product" }, {
    does: proposed([{ record: VersionScope }, { record: ProductCapability }], TEMPLATE_DRAFT),
    level: proposed({ computed: InitialRunMonitoringComputation, from: E2_3_3_4_1 }, TEMPLATE_DRAFT),
    needed: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Process }, { record: Connection }, { record: FixedAsset }, { record: Supplier }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what it costs when the business cannot yet deliver a product" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: LaunchReadinessDecision, type: "stored", place: "inside" },
    { record: InitialRunMonitoring, type: "computed", place: "inside", by: InitialRunMonitoringComputation },
    { record: PrepareDeliveryRequest, type: "stored", place: "inside" },
    { record: ChangeAsked, type: "stored", place: "inside" },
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10099, name: "Design and obtain necessary capabilities/materials and equipment"
// APQC PCF 8.0, element 10099, definition: "Developing and/or sourcing the essential machinery needed for creating purpose-built processes, as well as the raw materials, to produce the new products/services. Either design the equipment and materials needed internally, or source from external vendors. Obtain the feedstock or raw materials needed to prepare the finished products, as well as the machinery - hardware and software - needed to arrange production lines, factory operations, assemblies, and manufacturing processes. Revisit the technologies that underpin the new or revised products/services in order to source the right equipment and materials."
// Ours, printed from the slots below, name: "Obtain the resources for starting to make and deliver a new product"
// Ours, printed from the slots below, definition: "Obtain the resources for starting to make and deliver a new product, so that the work of starting to make and deliver a new product is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by a request to prepare delivery that activity 2.3.3.1 raises. What is there is stated by the fixed asset record, the connection record and the purchase order record. When it is needed is stated by the version scope record. Where it comes from is stated by the supplier record. What it costs is stated by the budget record and the purchase order record. What happens when there is not enough is stated by nothing, because no record says what happens to a launch when materials or equipment are missing. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the product capability, version scope, supplier, purchase order, fixed asset, connection and budget records. It is held to the decision rights and venture phase records. The products agent performs it. It raises a request to prepare delivery."
export const e2_3_3_1: Element = {
  id: "2.3.3.1", level: 4, parent: E2_3_3,
  pcf_id: 10099,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("obtain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: VersionScope, words: "starting to make and deliver a new product" }, {
    what: proposed({ request: PrepareDeliveryRequest, raised_by: E2_3_3_1 }, TEMPLATE_DRAFT),
    have: proposed([{ record: FixedAsset }, { record: Connection }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    when: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    from: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens to a launch when materials or equipment are missing" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to arrange production lines", DEFINITION_CUE, 0.7, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10097, name: "Identify requirements for changes to manufacturing/delivery processes"
// APQC PCF 8.0, element 10097, definition: "Identifying any changes that need to be effectuated in the organization's internal processes for manufacturing, and delivering the newly developed products/services. Determine if any changes need to be made to the production and distribution processes, in light of the new products/services. Begin production process planning. Prepare for factory layout planning. Generate shop-floor instructions and changes to the supply chain."
// Ours, printed from the slots below, name: "Define each requirement of a change to how products are made and delivered"
// Ours, printed from the slots below, definition: "Define each requirement of a change to how products are made and delivered, so that whoever makes a change to how products are made and delivered, and whoever checks it, mean the same thing by done. What must hold is stated by a change request that activity 2.3.3.2 raises. Where it comes from is stated by the product capability record and the version scope record. What must meet it is stated by the process record. By when it must hold is stated by the version scope record. That it holds is shown by initial run monitoring, which task 2.3.3.4.1 computes. It is changed or dropped only by the decision rights record. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the product capability, version scope and process records. It is held to the decision rights and venture phase records. The products agent performs it. It raises a change request."
export const e2_3_3_2: Element = {
  id: "2.3.3.2", level: 4, parent: E2_3_3,
  pcf_id: 10097,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.58), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Process, words: "a change to how products are made and delivered" }, {
    must_hold: proposed({ request: ChangeAsked, raised_by: E2_3_3_2 }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: ProductCapability }, { record: VersionScope }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Process }, TEMPLATE_DRAFT),
    due: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    check: proposed({ computed: InitialRunMonitoringComputation, from: E2_3_3_4_1 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: VersionScope, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11418, name: "Request engineering/process change"
// APQC PCF 8.0, element 11418, definition: "Requesting changes in the production and/or delivery operations for processing the new or revised products/services. Rectify any problems identified in the manufacturing or delivery processes (through Monitor production runs [11417]). Seek changes in components, repair machinery, optimize production lines, and tweak factory assemblies through a formal notice to the concerned division, known as an engineering change order."
// Ours, printed from the slots below, name: "Ask for each change to the way a product is made or delivered"
// Ours, printed from the slots below, definition: "Ask for each change to the way a product is made or delivered, so that the way a product is made or delivered is altered on purpose, and what depended on the old way still works. What is altered is stated by the process record and a change request that activity 2.3.3.3 raises. Why it is made is stated by the bug record and initial run monitoring, which task 2.3.3.4.1 computes. Whom and what it touches is stated by the change request record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by the change request record. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the process, software release, bug and initial run monitoring records. It is held to the decision rights and venture phase records. The products agent performs it. It raises a change request."
export const e2_3_3_3: Element = {
  id: "2.3.3.3", level: 4, parent: E2_3_3,
  pcf_id: 11418,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Process, words: "the way a product is made or delivered" }, {
    from_to: proposed([{ record: Process }, { request: ChangeAsked, raised_by: E2_3_3_3 }], TEMPLATE_DRAFT),
    reason: proposed([{ record: Bug }, { computed: InitialRunMonitoringComputation, from: E2_3_3_4_1 }], TEMPLATE_DRAFT),
    touches: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Bug, place: "inside" },
    { record: InitialRunMonitoring, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10100, name: "Install and validate production/service delivery process"
// APQC PCF 8.0, element 10100, definition: "Finalizing production process or methodology. Install and initiate the production process to manufacture the new products, using the equipment and machinery already assembled. In the case of new services, implement delivery processes and methodologies. Validate processes for the accuracy of their operation and proper functioning."
// Ours, printed from the slots below, name: "Set up and prove the process for making and delivering a product that is about to launch"
// Ours, printed from the slots below, definition: "Set up and prove the process for making and delivering a product that is about to launch, so that making and delivering a product that is about to launch comes out the same way each time, whoever does the work. What starts it is stated by the version scope record. What it takes in is stated by the fixed asset record and the connection record. The steps are stated by the process record and a request to prepare delivery that activity 2.3.3.4 raises. The rules it is held to are stated by the process record. What comes out is stated by the software release record. Whether it goes right is seen from initial run monitoring, which activity 2.3.3.4 computes. Who answers for it is stated by the process record. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the version scope, process, fixed asset, connection, software release and bug records. It is held to the decision rights and venture phase records. The products agent performs it. It raises a request to prepare delivery. It computes initial run monitoring."
export const e2_3_3_4: Element = {
  id: "2.3.3.4", level: 4, parent: E2_3_3,
  pcf_id: 10100,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("set up and prove", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "making and delivering a product that is about to launch" }, {
    start: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    uses: proposed([{ record: FixedAsset }, { record: Connection }], TEMPLATE_DRAFT),
    steps: proposed([{ record: Process }, { request: PrepareDeliveryRequest, raised_by: E2_3_3_4 }], TEMPLATE_DRAFT),
    rules: proposed({ record: Process }, TEMPLATE_DRAFT),
    result: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    watched: proposed({ computed: InitialRunMonitoringComputation, from: E2_3_3_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11417, name: "Monitor initial production runs"
// APQC PCF 8.0, element 11417, definition: "Regularly monitoring production runs of the production and/or delivery operations."
// Ours, printed from the slots below, name: "Watch the performance of the first run of a new product"
// Ours, printed from the slots below, definition: "Watch the performance of the first run of a new product, so that where the first run of a new product falls short is seen while there is still time to act. What was expected is stated by the version scope record and the process record. What happened is stated by the software release record and the bug record. How far apart the two are is initial run monitoring, which task 2.3.3.4.1 computes. Why they differ is stated by the bug record. What is done about it is stated by a change request that activity 2.3.3.3 raises. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the software release and bug records. It is held to the decision rights and venture phase records. The products agent performs it. It computes initial run monitoring."
export const e2_3_3_4_1: Element = {
  id: "2.3.3.4.1", level: 5, parent: E2_3_3_4,
  pcf_id: 11417,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: SoftwareRelease, words: "the first run of a new product" }, {
    expected: proposed([{ record: VersionScope }, { record: Process }], TEMPLATE_DRAFT),
    happened: proposed([{ record: SoftwareRelease }, { record: Bug }], TEMPLATE_DRAFT),
    gap: proposed({ computed: InitialRunMonitoringComputation, from: E2_3_3_4_1 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Bug }, TEMPLATE_DRAFT),
    answer: proposed({ request: ChangeAsked, raised_by: E2_3_3_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InitialRunMonitoring, type: "computed", place: "inside", by: InitialRunMonitoringComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19998, name: "Validate launch procedures"
// APQC PCF 8.0, element 19998, definition: "Verifying the measures/processes/techniques through systems and tools involved in the introduction of products and services."
// Ours, printed from the slots below, name: "Make the decision about whether everything is ready for a launch"
// Ours, printed from the slots below, definition: "Make the decision about whether everything is ready for a launch, so that the choice about whether everything is ready for a launch is made once, by the one who may make it, for reasons that can be read later. The question is stated by the launch readiness decision. What could be chosen is stated by the launch readiness decision. The options are judged by the version scope record and the support policy record. What is known about each option is stated by the work item record, the bug record and initial run monitoring, which activity 2.3.3.4 computes. Who may decide is stated by the decision rights record. What follows from it is stated by a launch request that activity 2.1.2.2 raises. It starts when the initial run monitoring record is written, the prepare delivery request is raised or the change request is raised. It reads the version scope, product capability, work item, bug, support policy, initial run monitoring, prepare delivery and change records. It is held to the decision rights and venture phase records. The founder performs it. It records the launch readiness decision."
export const e2_3_3_5: Element = {
  id: "2.3.3.5", level: 4, parent: E2_3_3,
  pcf_id: 19998,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: VersionScope, words: "whether everything is ready for a launch" }, {
    question: proposed({ decision: LaunchReadinessDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: LaunchReadinessDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: VersionScope }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: WorkItem }, { record: Bug }, { computed: InitialRunMonitoringComputation, from: E2_3_3_4 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: LaunchRequest, raised_by: E2_1_2_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
    { record: ChangeAsked, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E2_3_3 },
    { ref: VenturePhaseControl, source: E2_3_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
