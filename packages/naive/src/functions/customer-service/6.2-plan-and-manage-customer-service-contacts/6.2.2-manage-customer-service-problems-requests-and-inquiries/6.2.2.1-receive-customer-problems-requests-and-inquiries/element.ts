import { E6_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerRequestOpened, CustomerServiceAgent, ReplyDocument } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Activity } from "../../../../../records/types/activity.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10394, name: "Receive customer problems, requests, and inquiries"
// APQC PCF 8.0, element 10394, definition: "Receiving requests for information from customers over multiple channels. Receive various requests and inquiries from customers regarding products/services. Accept these inquiries through channels such as email, telephone, online forms, text messages, social media, and in person. Supply dedicated equipment, systems, and personnel."
// Ours, printed from the slots below, name: "Receive each request for help that reaches a customer service channel"
// Ours, printed from the slots below, definition: "Receive each request for help that reaches a customer service channel, so that whoever asks for help that reaches a customer service channel gets a fair answer in time. Who asks is stated by the activity record and the relationship record. What is asked is stated by the activity record and the support case record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the support policy record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the reply record. It starts when a customer request opens on a support channel. It reads the request, activity and relationship records. It is held to the support policy, consent and publication policy records. The customer service agent performs it. It writes the support case record."
export const e6_2_2_1: Element = {
  id: "6.2.2.1", level: 4, parent: E6_2_2,
  pcf_id: 10394,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: Request, words: "help that reaches a customer service channel" }, {
    asker: proposed([{ record: Activity }, { record: Relationship }], TEMPLATE_DRAFT),
    asked: proposed([{ record: Activity }, { record: SupportCase }], TEMPLATE_DRAFT),
    entitled: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed({ record: ReplyDocument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: CustomerRequestOpened }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
