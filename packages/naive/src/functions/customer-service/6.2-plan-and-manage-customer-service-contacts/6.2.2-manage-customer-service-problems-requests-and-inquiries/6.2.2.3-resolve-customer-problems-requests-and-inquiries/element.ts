import { E6_2_2, E6_2_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, FileBugRequest, RouteToOwnerRequest } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10395, name: "Resolve customer problems, requests, and inquiries"
// APQC PCF 8.0, element 10395, definition: "Routing customer inquiries in order to service them with the most apposite response. Direct customer inquires to the best suited personnel or system. Have a system or procedure capable of efficiently channeling these requests."
// Ours, printed from the slots below, name: "Resolve each issue with a product or service that a customer asks for help with"
// Ours, printed from the slots below, definition: "Resolve each issue with a product or service that a customer asks for help with, so that what has gone wrong with a product or service that a customer asks for help with is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record and the bug record. What puts it right is stated by the support case record, a request to route to owner that activity 6.2.2.3 raises and a request to file bug that activity 6.2.2.3 raises. Who answers for it is stated by the support case record and a request to route to owner that activity 6.2.2.3 raises. That it is over is shown by the support case record. It starts when a customer request opens on a support channel or a question cluster's help article is approved and its open requests wait. It reads the support case, product and bug records. It is held to the support policy record. The customer service agent performs it. It writes the support case record. It raises a request to route to owner and a request to file bug."
export const e6_2_2_3: Element = {
  id: "6.2.2.3", level: 4, parent: E6_2_2,
  pcf_id: 10395,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "a product or service that a customer asks for help with" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    fix: proposed([{ record: SupportCase }, { request: RouteToOwnerRequest, raised_by: E6_2_2_3 }, { request: FileBugRequest, raised_by: E6_2_2_3 }], TEMPLATE_DRAFT),
    owner: proposed([{ record: SupportCase }, { request: RouteToOwnerRequest, raised_by: E6_2_2_3 }], TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: RouteToOwnerRequest, type: "stored", place: "inside" },
    { record: FileBugRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("service them with the most apposite response", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
