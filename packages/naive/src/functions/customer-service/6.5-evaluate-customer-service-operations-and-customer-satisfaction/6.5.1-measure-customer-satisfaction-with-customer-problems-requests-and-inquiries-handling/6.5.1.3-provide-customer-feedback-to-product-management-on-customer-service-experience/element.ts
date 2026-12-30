import { E6_5_1, E6_5_1_2, E6_5_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AnswerClusterDecision, AnswerClusterRequestRequest, CustomerServiceAgent, QuestionCluster, QuestionClusterComputation } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 18126, name: "Provide customer feedback to product management on customer service experience"
// APQC PCF 8.0, element 18126, definition: "Handing over data to management to analyze common issues in regards to customer service."
// Ours, printed from the slots below, name: "Pass on the feedback on questions customers keep asking"
// Ours, printed from the slots below, definition: "Pass on the feedback on questions customers keep asking, so that what people think of questions customers keep asking changes what the business does next. Who gave it is stated by the support case record. What it is about is stated by question cluster, which activity 6.5.1.2 computes. What they said is stated by the support case record. What it adds up to is stated by question cluster, which activity 6.5.1.2 computes and the answer cluster decision. What was done with it is stated by a request to answer cluster that activity 6.5.1.3 raises. It starts when the answer cluster decision is taken, the question cluster record is written or the decision record record is written. It reads the answer cluster, question cluster, support case, product and decision record records. It is held to the support policy and publication policy records and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the request record. It raises a request to answer cluster."
export const e6_5_1_3: Element = {
  id: "6.5.1.3", level: 4, parent: E6_5_1,
  pcf_id: 18126,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("pass on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: QuestionCluster, words: "questions customers keep asking" }, {
    from: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    about: proposed({ computed: QuestionClusterComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
    says: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    means: proposed([{ computed: QuestionClusterComputation, from: E6_5_1_2 }, { decision: AnswerClusterDecision }], TEMPLATE_DRAFT),
    answer: proposed({ request: AnswerClusterRequestRequest, raised_by: E6_5_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AnswerClusterRequestRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AnswerClusterDecision, place: "inside" },
    { record: QuestionCluster, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
