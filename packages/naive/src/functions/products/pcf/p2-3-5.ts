// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_3 } from "./handles.ts";
import { E6_2_4, E6_4_1, E6_4_3, E6_4_6 } from "../../customer-service/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RecallPerformanceComputation = owed("recall-performance", "computation", "a computation with no module yet");
const RecallStrategyDecision = owed("recall-strategy", "decision", "a decision kind with no module yet", "recall strategy");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const RecallProcedureRequest = owed("recall-procedure", "request", "a request kind with no module yet", "recall procedure");
const RegisterHazardsRequest = owed("register-hazards", "request", "a request kind with no module yet", "register hazards");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CapabilityAboutToLaunch = owed("capability-about-to-launch", "trigger", "an event with no module yet", "a capability is about to launch");
const P0BugNamedHazard = owed("p0-bug-named-hazard", "trigger", "an event with no module yet", "a P0 bug names a hazard");
const RiskNamedHazard = owed("risk-named-hazard", "trigger", "an event with no module yet", "a risk names a hazard");

// APQC PCF 8.0, element 20092, name: "Develop recall strategy"
// APQC PCF 8.0, element 20092, definition: "Establishing procedures to handle recalls of defective products."
// Ours, printed from the slots below, name: "Develop the strategy for calling back a product that turns out to be unsafe"
// Ours, printed from the slots below, definition: "Develop the strategy for calling back a product that turns out to be unsafe, so that the separate choices about calling back a product that turns out to be unsafe pull the same way. The goal it serves is stated by the obligation record. What stands in the way is stated by the risk record and the bug record. The approach chosen is stated by the recall strategy decision. What it chooses not to do is stated by the recall strategy decision. Why it should work is stated by the risk record, the support case record and the supplier record. Whether it works is seen from recall performance, which process 6.5.5 computes. It is settled, and changed, only by the decision rights record. It starts when a capability is about to launch, a P0 bug names a hazard or a risk names a hazard. It reads the product, product capability, bug, support policy, support case, obligation, risk, supplier, process and relationship records. It is held to the publication policy and obligation records. The products agent performs it. It records the recall strategy decision. It raises a recall procedure request and a request to register hazards."
export const e2_3_5: Element = {
  id: "2.3.5", level: 3, parent: E2_3,
  pcf_id: 20092,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Recall, words: "calling back a product that turns out to be unsafe" }, {
    end: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Risk }, { record: Bug }], TEMPLATE_DRAFT),
    approach: proposed({ decision: RecallStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: RecallStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Risk }, { record: SupportCase }, { record: Supplier }], TEMPLATE_DRAFT),
    progress: proposed({ computed: RecallPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RecallStrategyDecision, type: "stored", place: "inside" },
    { record: RecallProcedureRequest, type: "stored", place: "inside" },
    { record: RegisterHazardsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Process, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: Obligation, source: E2 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityAboutToLaunch },
    { kind: "event", ref: P0BugNamedHazard },
    { kind: "event", ref: RiskNamedHazard },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to handle recalls of defective products", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E6_4_1,"kind":"control"},{"to":E6_4_3,"kind":"control"},{"to":E6_2_4,"kind":"control"},{"to":E6_4_6,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
