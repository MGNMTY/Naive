// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_3, E2_3_4 } from "./handles.ts";
import { E6_3_2 } from "../../customer-service/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { WarrantyPromiseDecision } from "../../metamodel/owed-decisions.ts";
import { WarrantyPolicy } from "../../metamodel/owed-records.ts";
import { CommunicateWarrantyRequest, SupplierWarrantyTermsRequest } from "../../metamodel/owed-requests.ts";
import { ProductsAgent } from "../../metamodel/owed-roles.ts";
import { CapabilityAboutToLaunch, WarrantyClaimsCrossedLine } from "../../metamodel/owed-triggers.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 20089, name: "Define warranty claims"
// APQC PCF 8.0, element 20089, definition: "Determining the exact terms and conditions under which specific warranties apply to certain goods or services."
export const e2_3_4: Element = {
  id: "2.3.4", level: 3, parent: E2_3,
  pcf_id: 20089,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.61), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: WarrantyPolicy, type: "stored", place: "inside" },
    { record: WarrantyPromiseDecision, type: "stored", place: "inside" },
    { record: SupplierWarrantyTermsRequest, type: "stored", place: "inside" },
    { record: CommunicateWarrantyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Obligation, source: E2 },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityAboutToLaunch },
    { kind: "event", ref: WarrantyClaimsCrossedLine },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E6_3_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 16893, name: "Determine and document warranty policies"
// APQC PCF 8.0, element 16893, definition: "Establishing warranty policies to assure customers that the company will guarantee its warranties that it issues."
export const e2_3_4_1: Element = {
  id: "2.3.4.1", level: 4, parent: E2_3_4,
  pcf_id: 16893,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: WarrantyPolicy, type: "stored", place: "inside" },
    { record: WarrantyPromiseDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E2_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16890, name: "Create and manage warranty rules/claim codes for products"
// APQC PCF 8.0, element 16890, definition: "Establishing and maintaining claims processing and routing rules. Establish and maintain claims processing and routing rules for product warranties, coverage lists, repair, fault, trouble codes, repair time setup, and warranty policy registration. This also includes rolling out the codes and rules, and the improvements/updates to these rules and codes via systematic updates."
export const e2_3_4_2: Element = {
  id: "2.3.4.2", level: 4, parent: E2_3_4,
  pcf_id: 16890,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WarrantyPolicy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20090, name: "Agree on warranty responsibilities with suppliers"
// APQC PCF 8.0, element 20090, definition: "Negotiating with manufacturers and dealers the obligations of each party in upholding warranties."
export const e2_3_4_3: Element = {
  id: "2.3.4.3", level: 4, parent: E2_3_4,
  pcf_id: 20090,
  verb: { generic: hole("not derived yet"), content: proposed("agree", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupplierWarrantyTermsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20091, name: "Define warranty related offerings for customers"
// APQC PCF 8.0, element 20091, definition: "Informing customers about warranties that apply to promoted products or services."
export const e2_3_4_4: Element = {
  id: "2.3.4.4", level: 4, parent: E2_3_4,
  pcf_id: 20091,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WarrantyPolicy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E2_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12673, name: "Communicate warranty policies and offerings"
// APQC PCF 8.0, element 12673, definition: "Communicating rules and updates via training manuals for new products and training resources."
export const e2_3_4_5: Element = {
  id: "2.3.4.5", level: 4, parent: E2_3_4,
  pcf_id: 12673,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CommunicateWarrantyRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E2_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
