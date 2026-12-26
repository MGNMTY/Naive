import { E9_9_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10930, name: "Perform tax planning/strategy"
// APQC PCF 8.0, element 10930, definition: "Creating and implementing strategies for taxes to be paid or collected by the business."
// Ours, printed from the slots below, name: "Make the decision about lowering this year's tax within the law"
// Ours, printed from the slots below, definition: "Make the decision about lowering this year's tax within the law, so that the choice about lowering this year's tax within the law is made once, by the one who may make it, for reasons that can be read later. The question is stated by the tax planning decision. What could be chosen is stated by the tax planning decision. The options are judged by the tax strategy decision and the obligation record. What is known about each option is stated by the journal entry record and the tax registration record. Who may decide is stated by the decision rights record. What follows from it is stated by the tax planning decision. It starts when the filing date on a tax obligation nears or a period ends. It reads the tax registration, journal entry and obligation records. It is held to the obligation record. The founder performs it. It records the tax planning decision."
export const e9_9_2_1: Element = {
  id: "9.9.2.1", level: 4, parent: E9_9_2,
  pcf_id: 10930,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: TaxRegistration, words: "lowering this year's tax within the law" }, {
    question: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    options: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: DecisionRecord }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: JournalEntry }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DecisionRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
