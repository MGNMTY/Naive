import { E3_4_1_3, E3_5_1_6, E3_5_1_8 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, Founder, PipelineComputation, SalesForecastComputation } from "../../../../../shared/owed.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../../records/types/opportunity.record.ts";

// APQC PCF 8.0, element 10193, name: "Record outcome of sales process"
// APQC PCF 8.0, element 10193, definition: "Completing all the paperwork associated with the sale of its products/services. Exchange any pertinent legal/financial information required for completing the sale, signing of a contract/work-order, and issuing copies of bills/invoices."
// Ours, printed from the slots below, name: "Record the information about how each sale ended and why"
// Ours, printed from the slots below, definition: "Record the information about how each sale ended and why, so that anyone who may see it can rely on what is on record about how each sale ended and why. What it says is stated by the opportunity record. Where it comes from is stated by the interaction record. What it is used for is stated by pipeline, which activity 3.5.1.6 computes and sales forecast, which activity 3.4.1.3 computes. That it is right is shown by the interaction record and the opportunity record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the interaction record is written. It reads the opportunity and interaction records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The founder performs it. It writes the opportunity record."
export const e3_5_1_8_5: Element = {
  id: "3.5.1.8.5", level: 5, parent: E3_5_1_8,
  pcf_id: 10193,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Opportunity, words: "how each sale ended and why" }, {
    holds: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    source: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    used_for: proposed([{ computed: PipelineComputation, from: E3_5_1_6 }, { computed: SalesForecastComputation, from: E3_4_1_3 }], TEMPLATE_DRAFT),
    correct: proposed([{ record: Interaction }, { record: Opportunity }], TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
