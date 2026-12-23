import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_1_3_5 } from "../../../../handles.ts";
import { ProductsAgent, RegisterObligationsRequest } from "../../../../../shared/owed.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { TrainingPlan } from "../../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 12772, name: "Train employees on appropriate regulatory requirements"
// APQC PCF 8.0, element 12772, definition: "Conducting training and impart learning to existing and new employees. Training will relate to the most recent/enforced regulations of the business to meet Manage regulatory requirements [12771]."
// Ours, printed from the slots below, name: "Run the training in the law that a product must obey"
// Ours, printed from the slots below, definition: "Run the training in the law that a product must obey, so that people can do what the law that a product must obey asks of them, and not only recall it. What people cannot do yet is stated by the training plan record. Who is trained is stated by the training plan record. What they learn is stated by the obligation record and the training plan record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the product record is written. It reads the product and obligation records. It is held to the jurisdiction record. The products agent performs it. It raises a request to register obligations."
export const e2_1_3_5_1: Element = {
  id: "2.1.3.5.1", level: 5, parent: E2_1_3_5,
  pcf_id: 12772,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Obligation, words: "the law that a product must obey" }, {
    gap: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    content: proposed([{ record: Obligation }, { record: TrainingPlan }], TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RegisterObligationsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
