import { E6_2_3, E6_2_3_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ComplaintAnalysisComputation, CustomerServiceAgent, InternationalComplaintsHandlingStandardControl, RedressDecision, ReplyDocument } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Activity } from "../../../../../records/types/activity.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10397, name: "Receive customer complaints"
// APQC PCF 8.0, element 10397, definition: "Receiving any complaints or grievances from customers for the organization's products/services. Receive objections, complaints, and criticism from customers regarding products/services through email, telephone, online forms, text messages, social media, in person, etc. Dedicate equipment, systems, and personnel."
// Ours, printed from the slots below, name: "Receive the feedback on a product or service that let a customer down"
// Ours, printed from the slots below, definition: "Receive the feedback on a product or service that let a customer down, so that what people think of a product or service that let a customer down changes what the business does next. Who gave it is stated by the support case record and the relationship record. What it is about is stated by the support case record. What they said is stated by the activity record. What it adds up to is stated by complaint analysis, which activity 6.2.3.5 computes. What was done with it is stated by the redress decision and the reply record. It starts when a customer request is classed as a complaint or a support case is reclassed as a complaint. It reads the request, activity and relationship records. It is held to the international complaints handling standard record. The customer service agent performs it. It writes the support case record."
export const e6_2_3_1: Element = {
  id: "6.2.3.1", level: 4, parent: E6_2_3,
  pcf_id: 10397,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "a product or service that let a customer down" }, {
    from: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    about: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    says: proposed({ record: Activity }, TEMPLATE_DRAFT),
    means: proposed({ computed: ComplaintAnalysisComputation, from: E6_2_3_5 }, TEMPLATE_DRAFT),
    answer: proposed([{ decision: RedressDecision }, { record: ReplyDocument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
