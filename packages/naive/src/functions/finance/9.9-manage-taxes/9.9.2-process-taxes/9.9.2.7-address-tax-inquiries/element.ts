import { E9_9_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, TaxCompliance, TaxComplianceComputation, TaxReturnDocument } from "../../../../shared/owed.ts";
import { AuthorityNotice } from "../../../../../records/types/authority-notice.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10936, name: "Address tax inquiries"
// APQC PCF 8.0, element 10936, definition: "Addressing any tax queries by any regulatory or government authorities. Review historical records related to taxation within the organization in order to respond to queries."
// Ours, printed from the slots below, name: "Answer each request for the facts behind a tax return"
// Ours, printed from the slots below, definition: "Answer each request for the facts behind a tax return, so that whoever asks for the facts behind a tax return gets a fair answer in time. Who asks is stated by the authority notice record. What is asked is stated by the authority notice record. What entitles them to it is stated by the obligation record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the authority notice record. The answer, and why, is stated by the authority notice record. It starts when the tax return record is written or the journal entry record is written. It reads the tax return, journal entry, tax registration and obligation records. It is held to the obligation record. The founder performs it. It computes tax compliance."
export const e9_9_2_7: Element = {
  id: "9.9.2.7", level: 4, parent: E9_9_2,
  pcf_id: 10936,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: AuthorityNotice, words: "the facts behind a tax return" }, {
    asker: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    asked: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    answer: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TaxCompliance, type: "computed", place: "inside", by: TaxComplianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxReturnDocument, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
