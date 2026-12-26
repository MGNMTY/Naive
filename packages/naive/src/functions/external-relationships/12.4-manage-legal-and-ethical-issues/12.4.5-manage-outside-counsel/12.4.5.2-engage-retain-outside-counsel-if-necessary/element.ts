import { E12_4_5, E12_4_5_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EngageCounselDecision, Founder, OpenTheLegalMatterRequest } from "../../../../shared/owed.ts";
import { AuthorityNotice } from "../../../../../records/types/authority-notice.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { CounselWork } from "../../../../../records/types/counsel-work.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InterestDeclaration } from "../../../../../records/types/interest-declaration.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../../records/types/matter-budget.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 11057, name: "Engage/Retain outside counsel if necessary"
// APQC PCF 8.0, element 11057, definition: "Recruiting the assistance of outside counsel for any legal and/or ethical concerns. Engage and/or retain any external counsel sought from subject matter experts and professionals."
// Ours, printed from the slots below, name: "Make the decision about hiring an outside lawyer"
// Ours, printed from the slots below, definition: "Make the decision about hiring an outside lawyer, so that the choice about hiring an outside lawyer is made once, by the one who may make it, for reasons that can be read later. The question is stated by the engage counsel decision. What could be chosen is stated by the engage counsel decision. The options are judged by the budget record and the money summary record. What is known about each option is stated by the risk record and the legal matter record. Who may decide is stated by the decision rights record. What follows from it is stated by a request to open the legal matter that activity 12.4.5.2 raises. It starts when the legal matter record is written. It reads the risk, legal matter, budget, money summary, authority notice, contract, counsel work, invoice, matter budget, obligation, party, people and supplier records. It is held to the decision rights record. The founder performs it. It writes the interest declaration record. It records the engage counsel decision. It raises a request to open the legal matter."
export const e12_4_5_2: Element = {
  id: "12.4.5.2", level: 4, parent: E12_4_5,
  pcf_id: 11057,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: LegalMatter, words: "hiring an outside lawyer" }, {
    question: proposed({ decision: EngageCounselDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: EngageCounselDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Risk }, { record: LegalMatter }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: OpenTheLegalMatterRequest, raised_by: E12_4_5_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: EngageCounselDecision, type: "stored", place: "inside" },
    { record: OpenTheLegalMatterRequest, type: "stored", place: "inside" },
    { record: InterestDeclaration, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: LegalMatter, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: AuthorityNotice, place: "inside" },
    { record: Contract, place: "inside" },
    { record: CounselWork, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: MatterBudget, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Party, place: "inside" },
    { record: People, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E12_4_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
