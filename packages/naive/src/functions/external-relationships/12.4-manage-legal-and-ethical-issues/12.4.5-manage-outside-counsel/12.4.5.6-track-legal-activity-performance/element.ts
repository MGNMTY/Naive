import { E12_4_5, E12_4_5_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EngageCounselDecision, ExternalRelationshipsAgent, LegalPerformance, LegalPerformanceComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { CounselWork } from "../../../../../records/types/counsel-work.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../../records/types/matter-budget.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 11061, name: "Track legal activity/performance"
// APQC PCF 8.0, element 11061, definition: "Keeping track of the legal activities and performance of the organization."
// Ours, printed from the slots below, name: "Track the performance of each legal matter"
// Ours, printed from the slots below, definition: "Track the performance of each legal matter, so that where each legal matter falls short is seen while there is still time to act. What was expected is stated by the legal matter record and the budget record. What happened is stated by the legal matter record and the money summary record. How far apart the two are is legal performance, which activity 12.4.5.6 computes. Why they differ is stated by nothing, because the figures show how far a matter missed and not why. What is done about it is stated by the engage counsel decision. It starts when the legal matter record is written, the counsel work record is written or the matter budget record is written. It reads the legal matter, budget, money summary, counsel work, invoice, matter budget, party, people and supplier records. It is held to the decision rights record. The external relationships agent performs it. It computes legal performance."
export const e12_4_5_6: Element = {
  id: "12.4.5.6", level: 4, parent: E12_4_5,
  pcf_id: 11061,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: LegalMatter, words: "each legal matter" }, {
    expected: proposed([{ record: LegalMatter }, { record: Budget }], TEMPLATE_DRAFT),
    happened: proposed([{ record: LegalMatter }, { record: MoneySummary }], TEMPLATE_DRAFT),
    gap: proposed({ computed: LegalPerformanceComputation, from: E12_4_5_6 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "the figures show how far a matter missed and not why" }, TEMPLATE_DRAFT),
    answer: proposed({ decision: EngageCounselDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LegalPerformance, type: "computed", place: "inside", by: LegalPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LegalMatter, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: CounselWork, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: MatterBudget, place: "inside" },
    { record: Party, place: "inside" },
    { record: People, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
