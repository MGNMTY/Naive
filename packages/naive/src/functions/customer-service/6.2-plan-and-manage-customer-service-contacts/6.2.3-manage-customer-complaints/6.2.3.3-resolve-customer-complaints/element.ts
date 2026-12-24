import { E6_2_3, E6_2_3_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, InternationalComplaintsHandlingStandardControl, PayRedressRequest, RedressDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10399, name: "Resolve customer complaints"
// APQC PCF 8.0, element 10399, definition: "Resolving any customer complaints that are deemed to be sound and reasonable. Redress any objections, grievances, and complaints received from customers regarding the offerings provided by the organization. Identify the legitimate complaints, where the situation needs to be appropriately corrected. Deploy personnel who can rectify the issue within a stipulated time frame."
// Ours, printed from the slots below, name: "Make the decision about how a complaint is put right"
// Ours, printed from the slots below, definition: "Make the decision about how a complaint is put right, so that the choice about how a complaint is put right is made once, by the one who may make it, for reasons that can be read later. The question is stated by the support case record. What could be chosen is stated by the support policy record. The options are judged by the support policy record and the obligation record. What is known about each option is stated by the support case record, the product record and the risk record. Who may decide is stated by the decision rights record. What follows from it is stated by the redress decision and a request to pay redress that activity 6.2.3.3 raises. It starts when a customer request is classed as a complaint or a support case is reclassed as a complaint. It reads the support case, support policy, product, obligation and risk records. It is held to the support policy, decision rights and international complaints handling standard records. The founder performs it. It writes the support case record. It records the redress decision. It raises a request to pay redress."
export const e6_2_3_3: Element = {
  id: "6.2.3.3", level: 4, parent: E6_2_3,
  pcf_id: 10399,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.62), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: RedressDecision, words: "how a complaint is put right" }, {
    question: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    options: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: SupportPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: Product }, { record: Risk }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: RedressDecision }, { request: PayRedressRequest, raised_by: E6_2_3_3 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: RedressDecision, type: "stored", place: "inside" },
    { record: PayRedressRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_3 },
    { ref: DecisionRights, source: E6_2_3 },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
