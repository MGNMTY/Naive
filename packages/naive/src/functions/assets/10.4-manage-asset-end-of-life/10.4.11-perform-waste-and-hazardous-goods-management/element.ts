import { BUSINESS } from "../../../../core/element-id.ts";
import { E10, E10_4, E10_4_11_5, E10_4_9 } from "../../handles.ts";
import { E13_7_3, E13_9_3 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_4_5 } from "../../../risk-and-compliance/handles.ts";
import { AssetsAgent, AuditPackDocument, DispositionDue, DispositionDueComputation, DispositionRouteDecision, HazardousWasteAndTransportRulesControl, RegisterObligationRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { WasteManifest } from "../../../../records/types/waste-manifest.record.ts";
import { WasteStream } from "../../../../records/types/waste-stream.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

const HazardousMaterialArrived = owed("hazardous-material-arrived", "trigger", "an event with no module yet", "a hazardous material arrives");
const SafetyDataSheetRevised = owed("safety-data-sheet-revised", "trigger", "an event with no module yet", "a safety data sheet is revised");
const HazardousMaterialRuleChanged = owed("hazardous-material-rule-changed", "trigger", "an event with no module yet", "a rule for hazardous materials changes");
const HazardousMaterialDueToLeave = owed("hazardous-material-due-to-leave", "trigger", "a schedule with no module yet", "a hazardous material is due to leave");

// APQC PCF 8.0, element 21583, name: "Perform waste and hazardous goods management"
// APQC PCF 8.0, element 21583, definition: "Planning and performing waste and hazardous goods management. In compliance with all legal, regulatory, and social/environmental requirements, plan, document, and conduct hazardous material handling, disposal, and reporting."
// Ours, printed from the slots below, name: "Manage the process for keeping hazardous materials and getting rid of them lawfully"
// Ours, printed from the slots below, definition: "Manage the process for keeping hazardous materials and getting rid of them lawfully, so that keeping hazardous materials and getting rid of them lawfully comes out the same way each time, whoever does the work. What starts it is stated by the hazardous substance record and disposition due, which activity 10.4.11.5 computes. What it takes in is stated by the hazardous substance record, the supplier record and the fixed asset record. The steps are stated by nothing, because no record writes the steps down. The rules it is held to are stated by the obligation record, the risk record and the decision rights record. What comes out is stated by the hazardous substance record and the waste manifest record. Whether it goes right is seen from the hazardous material audit pack record. Who answers for it is stated by the decision rights record. It starts when a hazardous material arrives, a safety data sheet is revised, a rule for hazardous materials changes or a hazardous material is due to leave. It reads the hazardous substance, obligation, supplier, risk and fixed asset records. It is held to the hazardous waste and transport rules and decision rights records. The assets agent performs it. It writes the hazardous substance, waste manifest, waste stream, request, work order and decision record records. It records the disposition route decision. It raises a request to register obligation. It computes disposition due. It compiles hazardous material audit pack."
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
    { record: WasteStream, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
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
