import { E3_5_5_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Founder, PartnerAgreement } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";
import { MarketingContent } from "../../../../../../records/types/marketing-content.record.ts";
import { PublicationPolicy } from "../../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20019, name: "Provide certification enablement training"
// APQC PCF 8.0, element 20019, definition: "Provide training and certification to develop strategies for marketing-driven sales."
// Ours, printed from the slots below, name: "Give the training in earning a partner certificate"
// Ours, printed from the slots below, definition: "Give the training in earning a partner certificate, so that people can do what earning a partner certificate asks of them, and not only recall it. What people cannot do yet is stated by nothing, because no record says which skill a partner lacks for its certificate. Who is trained is stated by the relationship record and the partner agreement record. What they learn is stated by the marketing content record. When it happens, and who gives it, is stated by the interaction record. That they can do it now is shown by the interaction record. It starts when a partner agreement is signed or a partner's review falls due. It reads the partner agreement, relationship and marketing content records. It is held to the publication policy record. The founder performs it. It writes the interaction record."
export const e3_5_5_1_1: Element = {
  id: "3.5.5.1.1", level: 5, parent: E3_5_5_1,
  pcf_id: 20019,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Relationship, words: "earning a partner certificate" }, {
    gap: proposed({ none: "no record says which skill a partner lacks for its certificate" }, TEMPLATE_DRAFT),
    who: proposed([{ record: Relationship }, { record: PartnerAgreement }], TEMPLATE_DRAFT),
    content: proposed({ record: MarketingContent }, TEMPLATE_DRAFT),
    when: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    worked: proposed({ record: Interaction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PartnerAgreement, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MarketingContent, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_5_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to develop strategies for marketing - driven sales", DEFINITION_CUE, 0.98),
  arrows: derived(readersOfWhatItWrites),
};
