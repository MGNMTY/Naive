// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_1, E6_1_6, E6_2_2 } from "./handles.ts";
import { E3_5_2 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { AgreementTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AgreeIntegrationRequest = owed("agree-integration", "request", "a request kind with no module yet", "agree integration");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FunctionSupportNeedsChanged = owed("function-support-needs-changed", "trigger", "an event with no module yet", "a function changes what it needs from support");
const SupportPolicyFirstAccepted = owed("support-policy-first-accepted", "trigger", "an event with no module yet", "the support policy is first accepted");

// APQC PCF 8.0, element 21707, name: "Identify and define customer service strategy integrations"
// APQC PCF 8.0, element 21707, definition: "Define how the customer service strategy will integrate with other departments like marketing, sales, and product development to ensure a seamless customer experience."
// Ours, printed from the slots below, name: "Define the agreement on work passed between customer service and the other functions"
// Ours, printed from the slots below, definition: "Define the agreement on work passed between customer service and the other functions, so that each side knows what it promised about work passed between customer service and the other functions, and can hold the other to it. Who is bound is stated by the support policy record and a request to agree integration that process 6.1.6 raises. What each side must do is stated by the support policy record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by nothing, because no record gives an arrangement between two functions a start or an end. Whether it is kept is seen from nothing, because no record checks that each function sends what it said it would. What follows when it is not kept is stated by nothing, because the support policy does not say what follows when a function sends nothing. It starts when the support policy is first accepted or a function changes what it needs from support. It reads the support policy, connection and product records. It is held to the decision rights record. The customer service agent performs it. It writes the support policy record. It raises a request to agree integration."
export const e6_1_6: Element = {
  id: "6.1.6", level: 3, parent: E6_1,
  pcf_id: 21707,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: E6_1, words: "work passed between customer service and the other functions" }, {
    parties: proposed([{ record: SupportPolicy }, { request: AgreeIntegrationRequest, raised_by: E6_1_6 }], TEMPLATE_DRAFT),
    promises: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ none: "no record gives an arrangement between two functions a start or an end" }, TEMPLATE_DRAFT),
    kept: proposed({ none: "no record checks that each function sends what it said it would" }, TEMPLATE_DRAFT),
    broken: proposed({ none: "the support policy does not say what follows when a function sends nothing" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportPolicy, type: "stored", place: "inside" },
    { record: AgreeIntegrationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SupportPolicyFirstAccepted },
    { kind: "event", ref: FunctionSupportNeedsChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure a seamless customer experience", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E3_5_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
