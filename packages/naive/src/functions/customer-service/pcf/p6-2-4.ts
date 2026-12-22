// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_2, E6_2_4 } from "./handles.ts";
import { E10_4_6, E10_4_7 } from "../../assets/pcf/handles.ts";
import { E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { RefundDecision } from "../../metamodel/owed-decisions.ts";
import { Relationship } from "../../metamodel/owed-records.ts";
import { ReceiveStockRequest, RefundPaymentRequest } from "../../metamodel/owed-requests.ts";
import { CustomerServiceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { CustomerReturnRequested } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 20094, name: "Process returns"
// APQC PCF 8.0, element 20094, definition: "Acquiring returns and identify if the returns are scraped or salvaged."
export const e6_2_4: Element = {
  id: "6.2.4", level: 3, parent: E6_2,
  pcf_id: 20094,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ReturnAuthorisation, type: "stored", place: "inside" },
    { record: RefundDecision, type: "stored", place: "inside" },
    { record: RefundPaymentRequest, type: "stored", place: "inside" },
    { record: ReceiveStockRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: CustomerReturnRequested }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E10_4_6,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E10_4_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10364, name: "Authorize return"
// APQC PCF 8.0, element 10364, definition: "Approving and carrying forward the requests by the customers to return the product. This is part of the process of returning a product in order to receive a refund, replacement, or repair during the product's warranty period."
export const e6_2_4_1: Element = {
  id: "6.2.4.1", level: 4, parent: E6_2_4,
  pcf_id: 10364,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("authorize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ReturnAuthorisation, type: "stored", place: "inside" },
    { record: RefundDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_4 },
    { ref: DecisionRights, source: E6_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20095, name: "Process return and record reason"
// APQC PCF 8.0, element 20095, definition: "Notating the reason for the return of the product."
export const e6_2_4_2: Element = {
  id: "6.2.4.2", level: 4, parent: E6_2_4,
  pcf_id: 20095,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ReturnAuthorisation, type: "stored", place: "inside" },
    { record: RefundPaymentRequest, type: "stored", place: "inside" },
    { record: ReceiveStockRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ReturnAuthorisation, place: "inside" },
    { record: RefundDecision, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
