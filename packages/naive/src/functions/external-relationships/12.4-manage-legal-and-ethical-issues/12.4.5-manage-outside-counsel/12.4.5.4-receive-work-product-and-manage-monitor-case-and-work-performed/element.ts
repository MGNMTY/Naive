import { E12_4_5, E12_4_5_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EngageCounselDecision, ExternalRelationshipsAgent, OpenTheLegalMatterRequest } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { AuthorityNotice } from "../../../../../records/types/authority-notice.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { CounselWork } from "../../../../../records/types/counsel-work.record.ts";
import { InterestDeclaration } from "../../../../../records/types/interest-declaration.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../../records/types/matter-budget.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 11059, name: "Receive work product and manage/monitor case and work performed"
// APQC PCF 8.0, element 11059, definition: "Receiving deliverables from outside counsel, and monitoring the efforts committed by them. Track the progress of, collect, and validate the required work product from the subject matter experts and professionals engaged as external counsel. Verify the amount of effort dedicated by these counsels to the issue at hand, in order to confirm their fees."
// Ours, printed from the slots below, name: "Make the assessment of the work an outside lawyer does on each case"
// Ours, printed from the slots below, definition: "Make the assessment of the work an outside lawyer does on each case, so that whether the work an outside lawyer does on each case is good enough is known from evidence, and something is done about it. What is looked at is stated by the legal matter record. It is held against the legal matter record and the engage counsel decision. The evidence is stated by the invoice record. What was found is stated by the legal matter record. Who judges is stated by the activity assignments record. What is done about it is stated by a request to open the legal matter that activity 12.4.5.4 raises. It starts when the legal matter record is written, the interest declaration record is written or the matter budget record is written. It reads the legal matter, authority notice, contract, interest declaration, matter budget, obligation, party, people and supplier records. It is held to the decision rights record. The external relationships agent performs it. It writes the counsel work record. It raises a request to open the legal matter."
export const e12_4_5_4: Element = {
  id: "12.4.5.4", level: 4, parent: E12_4_5,
  pcf_id: 11059,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: LegalMatter, words: "the work an outside lawyer does on each case" }, {
    of: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    against: proposed([{ record: LegalMatter }, { decision: EngageCounselDecision }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    found: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: OpenTheLegalMatterRequest, raised_by: E12_4_5_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: OpenTheLegalMatterRequest, type: "stored", place: "inside" },
    { record: CounselWork, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LegalMatter, place: "inside" },
    { record: AuthorityNotice, place: "inside" },
    { record: Contract, place: "inside" },
    { record: InterestDeclaration, place: "inside" },
    { record: MatterBudget, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Party, place: "inside" },
    { record: People, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("confirm their fees", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
