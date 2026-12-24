import { E7_7_8, E7_7_8_2, E7_7_8_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, SendInsightsRequest, WorkforceInsights, WorkforceInsightsComputation } from "../../../../shared/owed.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 21450, name: "Communicate workforce analysis outcomes"
// APQC PCF 8.0, element 21450, definition: "Summarize, package, and distribute results of workforce analysis."
// Ours, printed from the slots below, name: "Send the communication about what a study of the workforce found"
// Ours, printed from the slots below, definition: "Send the communication about what a study of the workforce found, so that the people what a study of the workforce found matters to know what they need to know, in time to use it. Whom it is for is stated by nothing, because no record says who must hear what a study found. What it says is stated by workforce insights, which activity 7.7.8.2 computes. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by a request to send insights that activity 7.7.8.3 raises. What it changed is seen from nothing, because no reading says whether anyone acted on what a study found. It goes out only once approved by the publication policy record. It starts when the workforce insights record is written. It reads the workforce insights record. It is held to the publication policy record. The human capital agent performs it. It raises a request to send insights."
export const e7_7_8_3: Element = {
  id: "7.7.8.3", level: 4, parent: E7_7_8,
  pcf_id: 21450,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: WorkforceInsightsComputation, words: "what a study of the workforce found" }, {
    audience: proposed({ none: "no record says who must hear what a study found" }, TEMPLATE_DRAFT),
    message: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ request: SendInsightsRequest, raised_by: E7_7_8_3 }, TEMPLATE_DRAFT),
    effect: proposed({ none: "no reading says whether anyone acted on what a study found" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SendInsightsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: WorkforceInsights, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E7_7_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
