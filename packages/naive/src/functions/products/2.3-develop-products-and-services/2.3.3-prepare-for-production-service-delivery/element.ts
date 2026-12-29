import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_1_4 } from "../../../assets/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_3, E2_3_3_4_1 } from "../../handles.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { ChangeAsked, InitialRunMonitoring, InitialRunMonitoringComputation, LaunchReadinessDecision, PrepareDeliveryRequest, ProductsAgent, VenturePhaseControl } from "../../../shared/owed.ts";
import { E4_3_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { VersionScope } from "../../../../records/types/version-scope.record.ts";

const ContinueDecidedAndVersionCommitted = owed("continue-decided-and-version-committed", "trigger", "an event with no module yet", "the founder decided to continue after the market test, and a version scope is committed");

// APQC PCF 8.0, element 19997, name: "Prepare for production/service delivery"
// APQC PCF 8.0, element 19997, definition: "Devising business plans and procedures for manufacturing/operations/production and delivery of services offered by the organization. Further in general terms the total amount of output that the manufacturing department is responsible to produce for each period."
// Ours, printed from the slots below, name: "Build the capability for making and delivering a new product"
// Ours, printed from the slots below, definition: "Build the capability for making and delivering a new product, so that the business can do what making and delivering a new product asks of it when it is needed. What it lets the business do is stated by the version scope record and the product capability record. How well it can do it today is stated by initial run monitoring, which task 2.3.3.4.1 computes. How well it needs to is stated by the version scope record. It rests on the process record, the connection record, the fixed asset record and the supplier record. What the shortfall costs is stated by nothing, because no record says what it costs when the business cannot yet deliver a product. Who answers for it is stated by the process record. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the product capability, version scope, bug, project, process, connection, fixed asset, supplier, purchase order, budget, support policy and software release records. It is held to the decision rights and venture phase records. The products agent performs it. It records the launch readiness decision. It raises a request to prepare delivery and a change request. It computes initial run monitoring."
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
    { record: Project, place: "inside" },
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
