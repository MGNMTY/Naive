import { E6_3_2_3, E6_3_2_3_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerServiceAgent, FieldServiceAndPartRequest } from "../../../../../shared/owed.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 12677, name: "Schedule field service"
// APQC PCF 8.0, element 12677, definition: "Scheduling additional investigative field service. This is performed for high priority claims or claims that require additional investigation. Field service engineers will gather additional information, perform further investigation, and qualify the definition of the issue."
// Ours, printed from the slots below, name: "Arrange the schedule for a field visit to inspect a claimed fault"
// Ours, printed from the slots below, definition: "Arrange the schedule for a field visit to inspect a claimed fault, so that everyone and everything a field visit to inspect a claimed fault needs is there at the right time, and nothing is booked twice. What is scheduled is stated by a field service and part request that task 6.3.2.3.2 raises. When each item starts and ends is stated by nothing, because the request for the visit carries no date. Who and what each item needs is stated by a field service and part request that task 6.3.2.3.2 raises, the support case record and the product record. What must come before what is stated by nothing, because nothing says which visit comes before another. What gives way when two collide is stated by the support case record. An item is moved by nothing, because no record says who may move a visit. It starts when the support case record is written. It reads the support case and product records. It is held to the support policy record. The customer service agent performs it. It raises a field service and part request."
export const e6_3_2_3_2: Element = {
  id: "6.3.2.3.2", level: 5, parent: E6_3_2_3,
  pcf_id: 12677,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: SupportCase, words: "a field visit to inspect a claimed fault" }, {
    items: proposed({ request: FieldServiceAndPartRequest, raised_by: E6_3_2_3_2 }, TEMPLATE_DRAFT),
    times: proposed({ none: "the request for the visit carries no date" }, TEMPLATE_DRAFT),
    uses: proposed([{ request: FieldServiceAndPartRequest, raised_by: E6_3_2_3_2 }, { record: SupportCase }, { record: Product }], TEMPLATE_DRAFT),
    order: proposed({ none: "nothing says which visit comes before another" }, TEMPLATE_DRAFT),
    clash: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may move a visit" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FieldServiceAndPartRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
