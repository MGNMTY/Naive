import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../handles.ts";
import { ProceedWithChangeDecision, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 20073, name: "Identify changes"
// APQC PCF 8.0, element 20073, definition: "Realizing issues within the original drafted solution and providing changes to correct those issues."
// Ours, printed from the slots below, name: "Identify each change to what a customer agreed to receive"
// Ours, printed from the slots below, definition: "Identify each change to what a customer agreed to receive, so that what a customer agreed to receive is altered on purpose, and what depended on the old way still works. What is altered is stated by the service engagement record. Why it is made is stated by nothing, because a scope change records its effect on price and date and not its reason. Whom and what it touches is stated by the service engagement record. What could go wrong is stated by nothing, because no record says what could go wrong if the scope changes. How it is undone is stated by nothing, because no record says how an approved scope change is undone. It is approved only by the proceed with change decision. That it took hold is shown by the service engagement record. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement record. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_2_4: Element = {
  id: "5.4.2.4", level: 4, parent: E5_4_2,
  pcf_id: 20073,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ChangeTemplate, { of: ServiceEngagement, words: "what a customer agreed to receive" }, {
    from_to: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    reason: proposed({ none: "a scope change records its effect on price and date and not its reason" }, TEMPLATE_DRAFT),
    touches: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong if the scope changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how an approved scope change is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ decision: ProceedWithChangeDecision }, TEMPLATE_DRAFT),
    done: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceEngagement, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to correct those issues", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
