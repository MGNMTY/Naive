import { E8_6_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20853, name: "Implement software change/release"
// APQC PCF 8.0, element 20853, definition: "Executing changes in software and services as per change/release schedule."
// Ours, printed from the slots below, name: "Make each change to the software the business runs"
// Ours, printed from the slots below, definition: "Make each change to the software the business runs, so that the software the business runs is altered on purpose, and what depended on the old way still works. What is altered is stated by the software release record. Why it is made is stated by the change request record. Whom and what it touches is stated by the software release record. What could go wrong is stated by the change request record. How it is undone is stated by the software release record. It is approved only by the decision rights record. That it took hold is shown by the software release record. It starts when an approved change's window opens. It reads the change request and product records. It is held to the decision rights record. The IT agent performs it. It writes the software release record."
export const e8_6_4_5: Element = {
  id: "8.6.4.5", level: 4, parent: E8_6_4,
  pcf_id: 20853,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: SoftwareRelease, words: "the software the business runs" }, {
    from_to: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    reason: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    touches: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
