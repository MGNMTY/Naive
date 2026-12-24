import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, LotNumberingDecision } from "../../../../shared/owed.ts";
import { E4_3_4 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";

// APQC PCF 8.0, element 10376, name: "Determine lot numbering system"
// APQC PCF 8.0, element 10376, definition: "Allotting an identification number to a particular quantity or lot of material manufactured. Assign lot numbers on the basis of specific production units, material similarity, etc. Place lot numbers on the outside of packaging."
// Ours, printed from the slots below, name: "Make the decision about how lots are numbered"
// Ours, printed from the slots below, definition: "Make the decision about how lots are numbered, so that the choice about how lots are numbered is made once, by the one who may make it, for reasons that can be read later. The question is stated by the lot numbering decision. What could be chosen is stated by the lot numbering decision. The options are judged by the obligation record. What is known about each option is stated by the lot numbering decision. Who may decide is stated by the decision rights record. What follows from it is stated by the lot record. It starts when production first switches on, incoming lot tracing first switches on, a lot is created or a recall asks where units went. It reads the obligation record. It is held to the obligation record. The founder performs it. It records the lot numbering decision."
export const e4_3_4_1: Element = {
  id: "4.3.4.1", level: 4, parent: E4_3_4,
  pcf_id: 10376,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Lot, words: "how lots are numbered" }, {
    question: proposed({ decision: LotNumberingDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: LotNumberingDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed({ decision: LotNumberingDecision }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Lot }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LotNumberingDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E4_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
