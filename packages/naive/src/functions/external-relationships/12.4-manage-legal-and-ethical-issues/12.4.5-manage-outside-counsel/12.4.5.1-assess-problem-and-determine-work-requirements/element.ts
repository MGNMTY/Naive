import { E12_4_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate, RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EngageCounselDecision, ExternalRelationshipsAgent } from "../../../../shared/owed.ts";
import { AuthorityNotice } from "../../../../../records/types/authority-notice.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11056, name: "Assess problem and determine work requirements"
// APQC PCF 8.0, element 11056, definition: "Examining the problems and deciding the action requirements for engaging outside counsel. This process element calls upon the organization to internally analyze the issues for which assistance from external counsel is needed. Additionally, the organization needs to break-down the issue, identifying the tasks and exercises where outside counsel can help."
// Ours, printed from the slots below, name: "Set each requirement of the legal work an outside lawyer would do"
// Ours, printed from the slots below, definition: "Set each requirement of the legal work an outside lawyer would do, so that whoever makes the legal work an outside lawyer would do, and whoever checks it, mean the same thing by done. What must hold is stated by the engage counsel decision. Where it comes from is stated by the risk record, the obligation record and the legal matter record. What must meet it is stated by the legal matter record. By when it must hold is stated by the obligation record. That it holds is shown by the legal matter record. It is changed or dropped only by the decision rights record. Its other object is each issue with a contract, a claim or a rule that may need an outside lawyer, so that what has gone wrong with a contract, a claim or a rule that may need an outside lawyer is put right, and does not come back. What went wrong is stated by the risk record and the legal matter record. Whom it harms, and how badly, is stated by the risk record and the legal matter record. Why it happened is stated by the risk record. What puts it right is stated by the engage counsel decision. Who answers for it is stated by the risk record. That it is over is shown by the legal matter record. It starts when a legal question exceeds what the business can answer itself or a legal matter needs counsel. It reads the risk, obligation, legal matter, authority notice, contract, party and people records. It is held to the decision rights record. The external relationships agent performs it. It writes the legal matter record."
export const e12_4_5_1: Element = {
  id: "12.4.5.1", level: 4, parent: E12_4_5,
  pcf_id: 11056,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: EngageCounselDecision, words: "the legal work an outside lawyer would do" }, {
    must_hold: proposed({ decision: EngageCounselDecision }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Risk }, { record: Obligation }, { record: LegalMatter }], TEMPLATE_DRAFT),
    met_by: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    check: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(IssueTemplate, { of: LegalMatter, words: "a contract, a claim or a rule that may need an outside lawyer" }, {
      what: proposed([{ record: Risk }, { record: LegalMatter }], TEMPLATE_DRAFT),
      harmed: proposed([{ record: Risk }, { record: LegalMatter }], TEMPLATE_DRAFT),
      cause: proposed({ record: Risk }, TEMPLATE_DRAFT),
      fix: proposed({ decision: EngageCounselDecision }, TEMPLATE_DRAFT),
      owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
      closed_when: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: LegalMatter, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: LegalMatter, place: "inside" },
    { record: AuthorityNotice, place: "inside" },
    { record: Contract, place: "inside" },
    { record: Party, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
