import { BUSINESS } from "../../../../core/element-id.ts";
import { E12_4 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { IssueTemplate } from "../../../metamodel/head-nouns.ts";
import { NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, StakeholderAgreement } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const SettleDefendOrDoNothingDecision = owed("settle-defend-or-do-nothing", "decision", "a decision kind with no module yet", "settle, defend or do nothing");
const OpenTheDisputeMatterRequest = owed("open-the-dispute-matter", "request", "a request kind with no module yet", "open the dispute matter");
const DisputeRouted = owed("dispute-routed", "trigger", "an event with no module yet", "a dispute is routed to External relationships");
const LegalClaimRouted = owed("legal-claim-routed", "trigger", "an event with no module yet", "a claim is routed to External relationships");

// APQC PCF 8.0, element 11050, name: "Resolve disputes and litigations"
// APQC PCF 8.0, element 11050, definition: "Resolving disputes or civil lawsuits internally or externally."
// Ours, printed from the slots below, name: "Resolve each issue with a party the business is in dispute or in court with"
// Ours, printed from the slots below, definition: "Resolve each issue with a party the business is in dispute or in court with, so that what has gone wrong with a party the business is in dispute or in court with is put right, and does not come back. What went wrong is stated by the legal matter record. Whom it harms, and how badly, is stated by the legal matter record and the risk record. Why it happened is stated by the risk record and the stakeholder agreement record. What puts it right is stated by the settle, defend or do nothing decision. Who answers for it is stated by the risk record. That it is over is shown by the legal matter record. It starts when a dispute is routed to External relationships or a claim is routed to External relationships. It reads the legal matter, risk, obligation and stakeholder agreement records. It is held to the decision rights record. The external relationships agent performs it. It records the settle, defend or do nothing decision. It raises a request to open the dispute matter."
export const e12_4_7: Element = {
  id: "12.4.7", level: 3, parent: E12_4,
  pcf_id: 11050,
  verb: { generic: proposed("modify", TEMPLATE_DRAFT), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: LegalMatter, words: "a party the business is in dispute or in court with" }, {
    what: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    harmed: proposed([{ record: LegalMatter }, { record: Risk }], TEMPLATE_DRAFT),
    cause: proposed([{ record: Risk }, { record: StakeholderAgreement }], TEMPLATE_DRAFT),
    fix: proposed({ decision: SettleDefendOrDoNothingDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SettleDefendOrDoNothingDecision, type: "stored", place: "inside" },
    { record: OpenTheDisputeMatterRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: LegalMatter, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: StakeholderAgreement, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DisputeRouted },
    { kind: "event", ref: LegalClaimRouted },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
