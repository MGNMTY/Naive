import { E10_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PropertySelectionDecision, PropertyStrategy } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { PropertyOption } from "../../../../../records/types/property-option.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { SiteSurvey } from "../../../../../records/types/site-survey.record.ts";

// APQC PCF 8.0, element 10960, name: "Select property"
// APQC PCF 8.0, element 10960, definition: "Assessing and choosing the appropriate property. Analyze the property requirements. Review the available property options. Finalize the most suitable option."
// Ours, printed from the slots below, name: "Make the decision about which place on the shortlist to take"
// Ours, printed from the slots below, definition: "Make the decision about which place on the shortlist to take, so that the choice about which place on the shortlist to take is made once, by the one who may make it, for reasons that can be read later. The question is stated by the property strategy record. What could be chosen is stated by the property option record. The options are judged by the property strategy record and the budget record. What is known about each option is stated by the property option record and the risk record. Who may decide is stated by the decision rights record. What follows from it is stated by the lease record. It starts when the property strategy record is written. It reads the property option, property strategy and risk records. It is held to the decision rights record. The founder performs it. It writes the property option and site survey records. It records the property selection decision."
export const e10_1_2_3: Element = {
  id: "10.1.2.3", level: 4, parent: E10_1_2,
  pcf_id: 10960,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: PropertyOption, words: "which place on the shortlist to take" }, {
    question: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    options: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: PropertyStrategy }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: PropertyOption }, { record: Risk }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Lease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyOption, type: "stored", place: "inside" },
    { record: PropertySelectionDecision, type: "stored", place: "inside" },
    { record: SiteSurvey, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyOption, place: "inside" },
    { record: PropertyStrategy, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
