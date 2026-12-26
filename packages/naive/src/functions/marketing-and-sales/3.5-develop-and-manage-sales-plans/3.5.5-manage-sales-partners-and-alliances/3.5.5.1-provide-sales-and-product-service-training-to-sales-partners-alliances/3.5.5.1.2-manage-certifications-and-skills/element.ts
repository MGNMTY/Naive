import { E3_5_5_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CompetenceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PartnerAgreement } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";
import { MarketingContent } from "../../../../../../records/types/marketing-content.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20020, name: "Manage certifications and skills"
// APQC PCF 8.0, element 20020, definition: "Reviewing, processing and issuing certifications and accrediting skills and competencies."
// Ours, printed from the slots below, name: "Certify each competence of a trained sales partner"
// Ours, printed from the slots below, definition: "Certify each competence of a trained sales partner, so that the business knows what a trained sales partner can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the relationship record. The result it reaches is stated by nothing, because no record says what each partner certificate stands for. It has been shown by the interaction record. What keeps others from copying it is stated by nothing, because a partner certificate is not meant to be hard to copy. It rests on the interaction record and the marketing content record. It is kept up by the interaction record. It starts when a partner agreement is signed or a partner's review falls due. It reads the interaction, relationship and partner agreement records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the interaction record."
export const e3_5_5_1_2: Element = {
  id: "3.5.5.1.2", level: 5, parent: E3_5_5_1,
  pcf_id: 20020,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.54), content: proposed("certify", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompetenceTemplate, { of: Relationship, words: "a trained sales partner" }, {
    holder: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    result: proposed({ none: "no record says what each partner certificate stands for" }, TEMPLATE_DRAFT),
    proof: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    hard_to_copy: proposed({ none: "a partner certificate is not meant to be hard to copy" }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Interaction }, { record: MarketingContent }], TEMPLATE_DRAFT),
    upkeep: proposed({ record: Interaction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Interaction, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: PartnerAgreement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
