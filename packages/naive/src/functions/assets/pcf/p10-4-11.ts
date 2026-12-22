// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_4, E10_4_8, E10_4_9, E10_4_11, E10_4_11_2, E10_4_11_5 } from "./handles.ts";
import { E13_7_3, E13_9_3 } from "../../capabilities/pcf/handles.ts";
import { E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ControlTemplate, DecisionTemplate, InformationTemplate, ObligationTemplate, OrderTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { WasteManifest } from "../../../records/types/waste-manifest.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DispositionDueComputation = owed("disposition-due", "computation", "a computation with no module yet");
const HazardousWasteAndTransportRulesControl = owed("hazardous-waste-and-transport-rules", "control", "a rule the function views name, with no module yet", "hazardous waste and transport rules");
const DispositionRouteDecision = owed("disposition-route", "decision", "a decision kind with no module yet", "disposition route");
const AssetReturnDocument = owed("asset-return", "document-kind", "a document kind with no module yet", "asset return");
const AuditPackDocument = owed("audit-pack", "document-kind", "a document kind with no module yet", "hazardous material audit pack");
const DispositionDue = owed("disposition-due", "record-type", "a derived record type with no module yet");
const RegisterObligationRequest = owed("register-obligation", "request", "a request kind with no module yet", "register obligation");
const ShipHazardousMaterialRequest = owed("ship-hazardous-material", "request", "a request kind with no module yet", "ship hazardous material");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HazardousMaterialArrived = owed("hazardous-material-arrived", "trigger", "an event with no module yet", "a hazardous material arrives");
const HazardousMaterialDueToLeave = owed("hazardous-material-due-to-leave", "trigger", "a schedule with no module yet", "a hazardous material is due to leave");
const HazardousMaterialRuleChanged = owed("hazardous-material-rule-changed", "trigger", "an event with no module yet", "a rule for hazardous materials changes");
const SafetyDataSheetRevised = owed("safety-data-sheet-revised", "trigger", "an event with no module yet", "a safety data sheet is revised");

// APQC PCF 8.0, element 21583, name: "Perform waste and hazardous goods management"
// APQC PCF 8.0, element 21583, definition: "Planning and performing waste and hazardous goods management. In compliance with all legal, regulatory, and social/environmental requirements, plan, document, and conduct hazardous material handling, disposal, and reporting."
// Ours, printed from the slots below, name: "Manage the process for keeping hazardous materials and getting rid of them lawfully"
// Ours, printed from the slots below, definition: "Manage the process for keeping hazardous materials and getting rid of them lawfully, so that keeping hazardous materials and getting rid of them lawfully comes out the same way each time, whoever does the work. What starts it is stated by the hazardous substance record and disposition due, which activity 10.4.11.5 computes. What it takes in is stated by the hazardous substance record, the supplier record and the fixed asset record. The steps are stated by nothing, because no record writes the steps down. The rules it is held to are stated by the obligation record, the risk record and the decision rights record. What comes out is stated by the hazardous substance record and the waste manifest record. Whether it goes right is seen from the hazardous material audit pack record. Who answers for it is stated by the decision rights record. It starts when a hazardous material arrives, a safety data sheet is revised, a rule for hazardous materials changes or a hazardous material is due to leave. It reads the hazardous substance, obligation, supplier, risk and fixed asset records. It is held to the hazardous waste and transport rules and decision rights records. The assets agent performs it. It writes the hazardous substance and waste manifest records. It records the disposition route decision. It raises a request to register obligation. It computes disposition due. It compiles hazardous material audit pack."
export const e10_4_11: Element = {
  id: "10.4.11", level: 3, parent: E10_4,
  pcf_id: 21583,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: HazardousSubstance, words: "keeping hazardous materials and getting rid of them lawfully" }, {
    start: proposed([{ record: HazardousSubstance }, { computed: DispositionDueComputation, from: E10_4_11_5 }], TEMPLATE_DRAFT),
    uses: proposed([{ record: HazardousSubstance }, { record: Supplier }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record writes the steps down" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: Risk }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: HazardousSubstance }, { record: WasteManifest }], TEMPLATE_DRAFT),
    watched: proposed({ record: AuditPackDocument }, TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: HazardousSubstance, type: "stored", place: "inside" },
    { record: WasteManifest, type: "stored", place: "inside" },
    { record: DispositionDue, type: "computed", place: "inside", by: DispositionDueComputation },
    { record: AuditPackDocument, type: "compiled", place: "inside" },
    { record: DispositionRouteDecision, type: "stored", place: "inside" },
    { record: RegisterObligationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Risk, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: HazardousWasteAndTransportRulesControl, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: HazardousMaterialArrived },
    { kind: "event", ref: SafetyDataSheetRevised },
    { kind: "event", ref: HazardousMaterialRuleChanged },
    { kind: "schedule", ref: HazardousMaterialDueToLeave },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_4_9,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E13_9_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 12180, name: "Maintain material safety data sheets"
// APQC PCF 8.0, element 12180, definition: "Preparing material safety sheets. Capture material safety records to properly apply handling and disposal requirements."
// Ours, printed from the slots below, name: "Keep the information about the dangers of each hazardous material"
// Ours, printed from the slots below, definition: "Keep the information about the dangers of each hazardous material, so that anyone who may see it can rely on what is on record about the dangers of each hazardous material. What it says is stated by the hazardous substance record. Where it comes from is stated by the hazardous substance record and the supplier record. What it is used for is stated by the disposition route decision and a request to ship hazardous material that process 10.4.8 raises. That it is right is shown by the hazardous substance record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because no record says how long an old safety sheet is kept. It starts when a hazardous material arrives, a safety data sheet is revised, a rule for hazardous materials changes or a hazardous material is due to leave. It reads the hazardous substance and supplier records. It is held to the hazardous waste and transport rules and decision rights records. The assets agent performs it. It writes the hazardous substance record."
export const e10_4_11_1: Element = {
  id: "10.4.11.1", level: 4, parent: E10_4_11,
  pcf_id: 12180,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: HazardousSubstance, words: "the dangers of each hazardous material" }, {
    holds: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    source: proposed([{ record: HazardousSubstance }, { record: Supplier }], TEMPLATE_DRAFT),
    used_for: proposed([{ decision: DispositionRouteDecision }, { request: ShipHazardousMaterialRequest, raised_by: E10_4_8 }], TEMPLATE_DRAFT),
    correct: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long an old safety sheet is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HazardousSubstance, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12181, name: "Maintain awareness of and communicate regulatory requirements"
// APQC PCF 8.0, element 12181, definition: "Understanding and communicating hazardous material regulatory requirements."
// Ours, printed from the slots below, name: "Track and pass on the obligations on each hazardous material"
// Ours, printed from the slots below, definition: "Track and pass on the obligations on each hazardous material, so that the business does what it must about each hazardous material, and can show that it did. What must or must not be done is stated by the obligation record and a request to register obligation that activity 10.4.11.2 raises. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record. That it was kept is shown by the obligation record. What follows when it is not kept is stated by the obligation record. It starts when the hazardous substance record is written. It reads the hazardous substance and obligation records. It is held to the hazardous waste and transport rules record. The assets agent performs it. It raises a request to register obligation."
export const e10_4_11_2: Element = {
  id: "10.4.11.2", level: 4, parent: E10_4_11,
  pcf_id: 12181,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("track and pass on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "each hazardous material" }, {
    says: proposed([{ record: Obligation }, { request: RegisterObligationRequest, raised_by: E10_4_11_2 }], TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RegisterObligationRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12182, name: "Maintain hazardous material handling and disposal"
// APQC PCF 8.0, element 12182, definition: "Planning, overseeing, and tracking hazardous material handling and disposal."
// Ours, printed from the slots below, name: "Keep the controls on storing, handling and disposing of hazardous materials"
// Ours, printed from the slots below, definition: "Keep the controls on storing, handling and disposing of hazardous materials, so that a mistake or a fraud in storing, handling and disposing of hazardous materials is stopped, or seen soon after. The risk it holds down is stated by the hazardous substance record and the risk record. What it checks or limits is stated by the hazardous substance record. It is performed by nothing, because no record names who checks the store against the safety sheet. When it runs is stated by nothing, because no record says how often the store is checked against the safety sheet. That it ran is shown by the hazardous substance record. What follows when it fails is stated by nothing, because the entry shows a missing safeguard, and no record says what follows. It starts when a hazardous material arrives, a safety data sheet is revised, a rule for hazardous materials changes or a hazardous material is due to leave. It reads the hazardous substance, obligation and risk records. It is held to the hazardous waste and transport rules record. The assets agent performs it. It writes the hazardous substance record."
export const e10_4_11_3: Element = {
  id: "10.4.11.3", level: 4, parent: E10_4_11,
  pcf_id: 12182,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: HazardousSubstance, words: "storing, handling and disposing of hazardous materials" }, {
    risk: proposed([{ record: HazardousSubstance }, { record: Risk }], TEMPLATE_DRAFT),
    check: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who checks the store against the safety sheet" }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says how often the store is checked against the safety sheet" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    failed: proposed({ none: "the entry shows a missing safeguard, and no record says what follows" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HazardousSubstance, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12183, name: "Manage compliance audits"
// APQC PCF 8.0, element 12183, definition: "Planning, supporting, and documenting hazardous material audits."
// Ours, printed from the slots below, name: "Prepare the assessment of the keeping and disposal of hazardous materials"
// Ours, printed from the slots below, definition: "Prepare the assessment of the keeping and disposal of hazardous materials, so that whether the keeping and disposal of hazardous materials is good enough is known from evidence, and something is done about it. What is looked at is stated by the hazardous substance record and the waste manifest record. It is held against the obligation record and the audit record. The evidence is stated by the hazardous material audit pack record. What was found is stated by the audit finding record. Who judges is stated by the audit record. What is done about it is stated by the corrective action record. It starts when the hazardous substance record is written. It reads the hazardous substance, waste manifest and obligation records. It is held to the hazardous waste and transport rules record. The assets agent performs it. It compiles hazardous material audit pack."
export const e10_4_11_4: Element = {
  id: "10.4.11.4", level: 4, parent: E10_4_11,
  pcf_id: 12183,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Audit, words: "the keeping and disposal of hazardous materials" }, {
    of: proposed([{ record: HazardousSubstance }, { record: WasteManifest }], TEMPLATE_DRAFT),
    against: proposed([{ record: Obligation }, { record: Audit }], TEMPLATE_DRAFT),
    evidence: proposed({ record: AuditPackDocument }, TEMPLATE_DRAFT),
    found: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
    by: proposed({ record: Audit }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AuditPackDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: WasteManifest, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12184, name: "Recognize need to disposition hazardous materials/waste"
// APQC PCF 8.0, element 12184, definition: "Identifying and establishing approaches to dispose of hazardous materials/waste."
// Ours, printed from the slots below, name: "Update the assessment of each hazardous material near the date it must leave"
// Ours, printed from the slots below, definition: "Update the assessment of each hazardous material near the date it must leave, so that whether each hazardous material near the date it must leave is good enough is known from evidence, and something is done about it. What is looked at is stated by the hazardous substance record. It is held against the hazardous substance record. The evidence is stated by the hazardous substance record. What was found is stated by disposition due, which activity 10.4.11.5 computes. Who judges is stated by nothing, because the list is worked out from dates and amounts, and nobody judges it. What is done about it is stated by the disposition route decision. It starts when the hazardous substance record is written. It reads the hazardous substance record. It is held to the hazardous waste and transport rules and decision rights records. The assets agent performs it. It computes disposition due."
export const e10_4_11_5: Element = {
  id: "10.4.11.5", level: 4, parent: E10_4_11,
  pcf_id: 12184,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.36), content: proposed("update", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: HazardousSubstance, words: "each hazardous material near the date it must leave" }, {
    of: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    against: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    evidence: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    found: proposed({ computed: DispositionDueComputation, from: E10_4_11_5 }, TEMPLATE_DRAFT),
    by: proposed({ none: "the list is worked out from dates and amounts, and nobody judges it" }, TEMPLATE_DRAFT),
    next: proposed({ decision: DispositionRouteDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DispositionDue, type: "computed", place: "inside", by: DispositionDueComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: HazardousSubstance, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12185, name: "Determine disposition and associated processing"
// APQC PCF 8.0, element 12185, definition: "Evaluating hazardous materials and waste for appropriate disposition. Apply requirements and initiate disposition activities."
// Ours, printed from the slots below, name: "Make the decision about how each hazardous material is disposed of"
// Ours, printed from the slots below, definition: "Make the decision about how each hazardous material is disposed of, so that the choice about how each hazardous material is disposed of is made once, by the one who may make it, for reasons that can be read later. The question is stated by disposition due, which activity 10.4.11.5 computes. What could be chosen is stated by the supplier record and the hazardous substance record. The options are judged by the obligation record. What is known about each option is stated by the hazardous substance record and the supplier record. Who may decide is stated by the decision rights record. What follows from it is stated by the waste manifest record. It starts when the disposition due record is written or the hazardous substance record is written. It reads the disposition due, hazardous substance and supplier records. It is held to the hazardous waste and transport rules and decision rights records. The founder performs it. It records the disposition route decision."
export const e10_4_11_6: Element = {
  id: "10.4.11.6", level: 4, parent: E10_4_11,
  pcf_id: 12185,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: HazardousSubstance, words: "how each hazardous material is disposed of" }, {
    question: proposed({ computed: DispositionDueComputation, from: E10_4_11_5 }, TEMPLATE_DRAFT),
    options: proposed([{ record: Supplier }, { record: HazardousSubstance }], TEMPLATE_DRAFT),
    criteria: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: HazardousSubstance }, { record: Supplier }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DispositionRouteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DispositionDue, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 },
    { ref: DecisionRights, source: E10_4_11 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12186, name: "Manage disposition, disposal, reprocessing activities"
// APQC PCF 8.0, element 12186, definition: "Performing disposition, disposal, and reprocessing activities."
// Ours, printed from the slots below, name: "Place each order for hazardous waste to be taken away and treated"
// Ours, printed from the slots below, definition: "Place each order for hazardous waste to be taken away and treated, so that what was ordered of hazardous waste to be taken away and treated arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the waste manifest record. What is ordered, and how much, is stated by the waste manifest record. What it costs is stated by the waste manifest record. Where and by when it arrives is stated by the waste manifest record. Its progress is stated by the waste manifest record. What happens when it is late, wrong or sent back is stated by the waste manifest record. It starts when the disposition route decision is taken or the hazardous substance record is written. It reads the disposition route, hazardous substance, supplier and fixed asset records. It is held to the hazardous waste and transport rules and decision rights records. The assets agent performs it. It writes the waste manifest record."
export const e10_4_11_7: Element = {
  id: "10.4.11.7", level: 4, parent: E10_4_11,
  pcf_id: 12186,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: WasteManifest, words: "hazardous waste to be taken away and treated" }, {
    parties: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    items: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    price: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    delivery: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    state: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    short: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WasteManifest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DispositionRouteDecision, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 },
    { ref: DecisionRights, source: E10_4_11 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12187, name: "Manage documentation and reporting"
// APQC PCF 8.0, element 12187, definition: "Documenting and reporting disposition, disposal, and reprocessing activities."
// Ours, printed from the slots below, name: "Keep the information about each load of hazardous waste that has left"
// Ours, printed from the slots below, definition: "Keep the information about each load of hazardous waste that has left, so that anyone who may see it can rely on what is on record about each load of hazardous waste that has left. What it says is stated by the waste manifest record. Where it comes from is stated by the waste manifest record. What it is used for is stated by the asset return record and the hazardous material audit pack record. That it is right is shown by the waste manifest record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because the manifest says its proofs are asked for years later, and not for how many years. It starts when a hazardous material arrives, a safety data sheet is revised, a rule for hazardous materials changes or a hazardous material is due to leave. It reads the waste manifest record. It is held to the hazardous waste and transport rules record. The assets agent performs it. It writes the waste manifest record."
export const e10_4_11_8: Element = {
  id: "10.4.11.8", level: 4, parent: E10_4_11,
  pcf_id: 12187,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: WasteManifest, words: "each load of hazardous waste that has left" }, {
    holds: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    source: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: AssetReturnDocument }, { record: AuditPackDocument }], TEMPLATE_DRAFT),
    correct: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "the manifest says its proofs are asked for years later, and not for how many years" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WasteManifest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: WasteManifest, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
