import { E8_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20772, name: "Define enterprise data models"
// APQC PCF 8.0, element 20772, definition: "Define different ways of representation, usage, and identification of data with independent or interdependent sources across the organization."
// Ours, printed from the slots below, name: "Draw the design of each kind of record the business keeps"
// Ours, printed from the slots below, definition: "Draw the design of each kind of record the business keeps, so that whoever makes each kind of record the business keeps knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the venture data model record. How it behaves in use is stated by the venture data model record. What it must stay within is stated by the venture data model record. Why this was chosen is stated by nothing, because the data model says what each kind of record means, and not why it was shaped that way. That it works is shown by nothing, because no check shows yet that the data model fits what the business stores. It is approved only by the decision rights record. It starts when onboarding asks whether the business runs on other systems, a connection is added or a person asks to move a record type. It reads the product, requirement and venture data model records. It is held to the decision rights record and the rule that retiring cannot be undone without an override and a reason. The IT agent performs it. It writes the venture data model record."
export const e8_4_2_2: Element = {
  id: "8.4.2.2", level: 4, parent: E8_4_2,
  pcf_id: 20772,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("draw", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: VentureDataModel, words: "each kind of record the business keeps" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    behaves: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    limits: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    why: proposed({ none: "the data model says what each kind of record means, and not why it was shaped that way" }, TEMPLATE_DRAFT),
    shown_by: proposed({ none: "no check shows yet that the data model fits what the business stores" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: VentureDataModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
