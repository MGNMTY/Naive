import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../handles.ts";
import { Founder, ProceedWithChangeDecision } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 20074, name: "Obtain approval to proceed"
// APQC PCF 8.0, element 20074, definition: "Gaining approval from all avenues to proceed with providing solutions for service delivery."
// Ours, printed from the slots below, name: "Get the decision about whether to go ahead with a changed piece of work"
// Ours, printed from the slots below, definition: "Get the decision about whether to go ahead with a changed piece of work, so that the choice about whether to go ahead with a changed piece of work is made once, by the one who may make it, for reasons that can be read later. The question is stated by the proceed with change decision. What could be chosen is stated by the proceed with change decision. The options are judged by the customer contract record and the service engagement record. What is known about each option is stated by the service engagement record. Who may decide is stated by the decision rights record. What follows from it is stated by the proceed with change decision and the service engagement record. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement record. It is held to the decision rights record. The founder performs it. It writes the service engagement record. It records the proceed with change decision."
export const e5_4_2_5: Element = {
  id: "5.4.2.5", level: 4, parent: E5_4_2,
  pcf_id: 20074,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("get", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ServiceEngagement, words: "whether to go ahead with a changed piece of work" }, {
    question: proposed({ decision: ProceedWithChangeDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ProceedWithChangeDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Contract }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    evidence: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ProceedWithChangeDecision }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: ProceedWithChangeDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceEngagement, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
