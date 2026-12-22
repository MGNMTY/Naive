// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_2, E10_2_2, E10_2_4, E10_2_4_1 } from "./handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DesignTemplate, PlanTemplate, RequestTemplate, RequirementTemplate, ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { Permit } from "../../../records/types/permit.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ConstructionProgressComputation = owed("construction-progress", "computation", "a computation with no module yet");
const BuildingCodesControl = owed("building-codes", "control", "a rule the function views name, with no module yet", "building codes and the permits the authority sets");
const ApproveBuildDecision = owed("approve-build", "decision", "a decision kind with no module yet", "approve build");
const CapitalPlan = owed("capital-plan", "record-type", "the function views name it; its schema is not built");
const ConstructionPlan = owed("construction-plan", "record-type", "the function views name it; its schema is not built");
const PropertyStrategy = owed("property-strategy", "record-type", "the function views name it; its schema is not built");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CapitalPlanLineNeedsBuild = owed("capital-plan-line-needs-build", "trigger", "an event with no module yet", "a capital plan line needs something built, fitted out or modified");
const ConstructionPlanningRequested = owed("construction-planning-requested", "trigger", "a request with no module yet", "a request from Plan facility needs something built, fitted out or modified");

// APQC PCF 8.0, element 20139, name: "Design and plan asset construction"
// APQC PCF 8.0, element 20139, definition: "Outlining the steps and strategies needed to construct assets. Verify that all regulations are adhered to and that all permissions have been granted. Organize and plan for resources to complete construction."
// Ours, printed from the slots below, name: "Draw up the plan for a build, from its design to its permits"
// Ours, printed from the slots below, definition: "Draw up the plan for a build, from its design to its permits, so that those who work on a build, from its design to its permits reach one result by a date, and each knows their part. The result it is meant to reach is stated by the capital plan record. The work that gets there is stated by the construction plan record. Who does each part is stated by the construction plan record. By when each part is done is stated by the construction plan record. The money and hours it may use are stated by the capital plan record. What it takes for granted is stated by the supplier record and the risk record. Whether it is on course is seen from construction progress, which activity 10.2.4.1 computes. It is approved only by the approve build decision. It starts when a capital plan line needs something built, fitted out or modified or a request from Plan facility needs something built, fitted out or modified. It reads the capital plan, property strategy, lease, fixed asset, supplier, risk and product records. It is held to the building codes and the permits the authority sets and decision rights records. The assets agent performs it. It writes the construction plan and permit records. It records the approve build decision."
export const e10_2_2: Element = {
  id: "10.2.2", level: 3, parent: E10_2,
  pcf_id: 20139,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ConstructionPlan, words: "a build, from its design to its permits" }, {
    result: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Supplier }, { record: Risk }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ConstructionProgressComputation, from: E10_2_4_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ decision: ApproveBuildDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ConstructionPlan, type: "stored", place: "inside" },
    { record: Permit, type: "stored", place: "inside" },
    { record: ApproveBuildDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: PropertyStrategy, place: "inside" },
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: BuildingCodesControl, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapitalPlanLineNeedsBuild },
    { kind: "request", ref: ConstructionPlanningRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to construct assets", DEFINITION_CUE, 0.76, ["grounded"]),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E10_2_4,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 19220, name: "Develop construction strategy"
// APQC PCF 8.0, element 19220, definition: "Developing a strategy to perform asset construction. Assure that timelines, regulations, and resources are on task and on budget."
// Ours, printed from the slots below, name: "Write the plan for carrying out a build, step by step"
// Ours, printed from the slots below, definition: "Write the plan for carrying out a build, step by step, so that those who work on carrying out a build, step by step reach one result by a date, and each knows their part. The result it is meant to reach is stated by the capital plan record. The work that gets there is stated by the construction plan record. Who does each part is stated by the construction plan record. By when each part is done is stated by the construction plan record. The money and hours it may use are stated by the capital plan record. What it takes for granted is stated by the supplier record and the risk record. Whether it is on course is seen from construction progress, which activity 10.2.4.1 computes. It is approved only by the approve build decision. It starts when a capital plan line needs something built, fitted out or modified or a request from Plan facility needs something built, fitted out or modified. It reads the capital plan, lease, supplier and risk records. It is held to the building codes and the permits the authority sets and decision rights records. The assets agent performs it. It writes the construction plan record."
export const e10_2_2_1: Element = {
  id: "10.2.2.1", level: 4, parent: E10_2_2,
  pcf_id: 19220,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ConstructionPlan, words: "carrying out a build, step by step" }, {
    result: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Supplier }, { record: Risk }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ConstructionProgressComputation, from: E10_2_4_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ decision: ApproveBuildDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11276, name: "Perform construction performance management"
// APQC PCF 8.0, element 11276, definition: "Managing the construction process to ensure that activates are on task, on budget, and are being performed with safety and quality in mind."
// Ours, printed from the slots below, name: "Set each requirement of a finished stage of a build"
// Ours, printed from the slots below, definition: "Set each requirement of a finished stage of a build, so that whoever makes a finished stage of a build, and whoever checks it, mean the same thing by done. What must hold is stated by the construction plan record. Where it comes from is stated by the capital plan record. What must meet it is stated by the work order record. By when it must hold is stated by the construction plan record. That it holds is shown by construction progress, which activity 10.2.4.1 computes. It is changed or dropped only by the decision rights record. It starts when a capital plan line needs something built, fitted out or modified or a request from Plan facility needs something built, fitted out or modified. It reads the construction plan record. It is held to the building codes and the permits the authority sets and decision rights records. The assets agent performs it. It writes the construction plan record."
export const e10_2_2_2: Element = {
  id: "10.2.2.2", level: 4, parent: E10_2_2,
  pcf_id: 11276,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: ConstructionPlan, words: "a finished stage of a build" }, {
    must_hold: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    met_by: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    due: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    check: proposed({ computed: ConstructionProgressComputation, from: E10_2_4_1 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConstructionPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that activates are on task", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19221, name: "Obtain construction permissions"
// APQC PCF 8.0, element 19221, definition: "Gathering the required permits for construction from the proper jurisdiction. This may include inspections during and after construction to verify that the new asset meets all national, regional, and local codes."
// Ours, printed from the slots below, name: "Make each request for permission to build"
// Ours, printed from the slots below, definition: "Make each request for permission to build, so that whoever asks for permission to build gets a fair answer in time. Who asks is stated by the permit record. What is asked is stated by the permit record. What entitles them to it is stated by the construction plan record. Who may answer it is stated by the permit record. By when it is answered is stated by nothing, because a permit says when it was issued, and not by when the authority must answer. The answer, and why, is stated by the permit record. It starts when the construction plan record is written. It reads the construction plan and lease records. It is held to the building codes and the permits the authority sets and decision rights records. The founder performs it. It writes the permit record."
export const e10_2_2_3: Element = {
  id: "10.2.2.3", level: 4, parent: E10_2_2,
  pcf_id: 19221,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Permit, words: "permission to build" }, {
    asker: proposed({ record: Permit }, TEMPLATE_DRAFT),
    asked: proposed({ record: Permit }, TEMPLATE_DRAFT),
    entitled: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Permit }, TEMPLATE_DRAFT),
    due: proposed({ none: "a permit says when it was issued, and not by when the authority must answer" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Permit }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permit, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: BuildingCodesControl, source: E10_2_2 },
    { ref: DecisionRights, source: E10_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19222, name: "Design assets"
// APQC PCF 8.0, element 19222, definition: "Designing assets to meet organizational needs as well as ensuring that the asset adheres to all national, regional, and local construction codes."
// Ours, printed from the slots below, name: "Draw up the design of the thing to be built"
// Ours, printed from the slots below, definition: "Draw up the design of the thing to be built, so that whoever makes the thing to be built knows what to make, and it does what it is for once made. What it must do is stated by the property strategy record and the capital plan record. Its parts, and how they fit, are stated by the construction plan record. How it behaves in use is stated by the construction plan record. What it must stay within is stated by the permit record. Why this was chosen is stated by nothing, because the construction plan keeps the design chosen, and not why it was chosen over another. That it works is shown by the work order record. It is approved only by the approve build decision. It starts when a capital plan line needs something built, fitted out or modified or a request from Plan facility needs something built, fitted out or modified. It reads the capital plan, property strategy, fixed asset and product records. It is held to the building codes and the permits the authority sets record. The assets agent performs it. It writes the construction plan record."
export const e10_2_2_4: Element = {
  id: "10.2.2.4", level: 4, parent: E10_2_2,
  pcf_id: 19222,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ConstructionPlan, words: "the thing to be built" }, {
    does: proposed([{ record: PropertyStrategy }, { record: CapitalPlan }], TEMPLATE_DRAFT),
    made_of: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    behaves: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    limits: proposed({ record: Permit }, TEMPLATE_DRAFT),
    why: proposed({ none: "the construction plan keeps the design chosen, and not why it was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    approved_by: proposed({ decision: ApproveBuildDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: PropertyStrategy, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: BuildingCodesControl, source: E10_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet organizational needs as well", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19223, name: "Plan construction resources"
// APQC PCF 8.0, element 19223, definition: "Determining what resources will need to be acquired in order to carry out construction. Plan when, where, and how resources will be used. Determine the length of time resources will be utilized."
// Ours, printed from the slots below, name: "Plan the resources for a build, both its labour and its materials"
// Ours, printed from the slots below, definition: "Plan the resources for a build, both its labour and its materials, so that the work of a build, both its labour and its materials is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the construction plan record. What is there is stated by the inventory item record and the fixed asset record. When it is needed is stated by the construction plan record. Where it comes from is stated by the supplier record. What it costs is stated by the construction plan record. What happens when there is not enough is stated by nothing, because no record says what gives way when labour or materials run short. It starts when a capital plan line needs something built, fitted out or modified or a request from Plan facility needs something built, fitted out or modified. It reads the construction plan and supplier records. It is held to the building codes and the permits the authority sets and decision rights records. The assets agent performs it. It writes the construction plan record."
export const e10_2_2_5: Element = {
  id: "10.2.2.5", level: 4, parent: E10_2_2,
  pcf_id: 19223,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: ConstructionPlan, words: "a build, both its labour and its materials" }, {
    what: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    have: proposed([{ record: InventoryItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    when: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    from: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    cost: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when labour or materials run short" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
