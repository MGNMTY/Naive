// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_4, E12_4_4_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate } from "../../metamodel/head-nouns.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Raise } from "../../../records/types/raise.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BoundaryComplianceStatusComputation = owed("boundary-compliance-status", "computation", "a computation with no module yet");
const SignedByAPersonControl = owed("signed-by-a-person", "control", "a rule the function views name, with no module yet", "rule that a person signs it");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderAgreement = owed("stakeholder-agreement", "record-type", "the function views name it; its schema is not built");
const ContractForAnotherRoleRequest = owed("contract-for-another-role", "request", "a request kind with no module yet", "contract for another role");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const RelationshipReachedAgreement = owed("relationship-reached-agreement", "trigger", "an event with no module yet", "a relationship of External relationships' own reaches the point of an agreement");
const TermsNegotiationRequested = owed("terms-negotiation-requested", "trigger", "a request with no module yet", "another function asks for terms to be negotiated");

// APQC PCF 8.0, element 11052, name: "Negotiate and document agreements/contracts"
// APQC PCF 8.0, element 11052, definition: "Negotiating terms to reach a final draft of a contract that is acceptable to all parties."
// Ours, printed from the slots below, name: "Negotiate and write the agreement on dealings with a lender, investor, agency or trade group"
// Ours, printed from the slots below, definition: "Negotiate and write the agreement on dealings with a lender, investor, agency or trade group, so that each side knows what it promised about dealings with a lender, investor, agency or trade group, and can hold the other to it. Who is bound is stated by the stakeholder agreement record and the relationship record. What each side must do is stated by the stakeholder agreement record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the stakeholder agreement record. Whether it is kept is seen from boundary compliance status, which activity 12.4.4.2 computes. What follows when it is not kept is stated by the stakeholder agreement record. It starts when a relationship of External relationships' own reaches the point of an agreement or another function asks for terms to be negotiated. It reads the relationship, raise, obligation, risk and constraints records. It is held to the decision rights record and the rule that a person signs it. The external relationships agent performs it. It writes the stakeholder agreement record. It raises a contract for another role request."
export const e12_4_9: Element = {
  id: "12.4.9", level: 3, parent: E12_4,
  pcf_id: 11052,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.67), content: proposed("negotiate and write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: StakeholderAgreement, words: "dealings with a lender, investor, agency or trade group" }, {
    parties: proposed([{ record: StakeholderAgreement }, { record: Relationship }], TEMPLATE_DRAFT),
    promises: proposed({ record: StakeholderAgreement }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: StakeholderAgreement }, TEMPLATE_DRAFT),
    kept: proposed({ computed: BoundaryComplianceStatusComputation, from: E12_4_4_2 }, TEMPLATE_DRAFT),
    broken: proposed({ record: StakeholderAgreement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StakeholderAgreement, type: "stored", place: "inside" },
    { record: ContractForAnotherRoleRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Raise, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Constraints, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: SignedByAPersonControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RelationshipReachedAgreement },
    { kind: "request", ref: TermsNegotiationRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
