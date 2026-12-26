import { E12_2_1, E12_2_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, RelationshipReviewComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { AdviceGiven } from "../../../../../records/types/advice-given.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12872, name: "Receive input from internal advisors"
// APQC PCF 8.0, element 12872, definition: "Garnering internal advice from an informal group in order to successfully maintain and advance relationships."
// Ours, printed from the slots below, name: "Gather the feedback on the government relationships that people inside the business advise on"
// Ours, printed from the slots below, definition: "Gather the feedback on the government relationships that people inside the business advise on, so that what people think of the government relationships that people inside the business advise on changes what the business does next. Who gave it is stated by the people record. What it is about is stated by the relationship record. What they said is stated by the interaction record. What it adds up to is stated by relationship review, which activity 12.2.1.3 computes. What was done with it is stated by the relationship record. It starts when a rule that affects the business is named by an obligation or a risk, an authority that affects the business is named by an obligation or a risk or a relationship's review falls due. It reads the relationship and people records. It is held to the delegation, decision rights and publication policy records. The external relationships agent performs it. It writes the relationship and advice given records."
export const e12_2_1_4: Element = {
  id: "12.2.1.4", level: 4, parent: E12_2_1,
  pcf_id: 12872,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.4), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Relationship, words: "the government relationships that people inside the business advise on" }, {
    from: proposed({ record: People }, TEMPLATE_DRAFT),
    about: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    says: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    means: proposed({ computed: RelationshipReviewComputation, from: E12_2_1_3 }, TEMPLATE_DRAFT),
    answer: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: AdviceGiven, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
