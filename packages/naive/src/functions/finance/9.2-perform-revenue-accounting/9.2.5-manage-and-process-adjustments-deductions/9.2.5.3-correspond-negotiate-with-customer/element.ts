import { E9_2_5, E9_2_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AdjustmentDecision, AnswerCustomerRequest, FinanceAgent } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10811, name: "Correspond/Negotiate with customer"
// APQC PCF 8.0, element 10811, definition: "Providing suitable offers to customers. Present different offers (e.g., discounts) available for customers or buyers."
// Ours, printed from the slots below, name: "Raise each request for an answer to a customer who disputes a bill"
// Ours, printed from the slots below, definition: "Raise each request for an answer to a customer who disputes a bill, so that whoever asks for an answer to a customer who disputes a bill gets a fair answer in time. Who asks is stated by a request to answer customer that activity 9.2.5.3 raises. What is asked is stated by a request to answer customer that activity 9.2.5.3 raises. What entitles them to it is stated by the adjustment decision. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the support case record. It starts when the decision record record is written. It reads the decision record, support case and invoice records. It is held to the policy record. The finance agent performs it. It writes the request record."
export const e9_2_5_3: Element = {
  id: "9.2.5.3", level: 4, parent: E9_2_5,
  pcf_id: 10811,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: SupportCase, words: "an answer to a customer who disputes a bill" }, {
    asker: proposed({ request: AnswerCustomerRequest, raised_by: E9_2_5_3 }, TEMPLATE_DRAFT),
    asked: proposed({ request: AnswerCustomerRequest, raised_by: E9_2_5_3 }, TEMPLATE_DRAFT),
    entitled: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], PROGRAM_SLOTS),
  output_types: proposed(["stored"], PROGRAM_SLOTS),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Invoice, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: proposed([{ ref: Policy, source: E9_2_5 }], PROGRAM_SLOTS),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
