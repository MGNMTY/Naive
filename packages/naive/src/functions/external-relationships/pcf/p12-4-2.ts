// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_4, E12_4_2 } from "./handles.ts";
import { E10_1_4 } from "../../assets/pcf/handles.ts";
import { E13_2_2 } from "../../capabilities/pcf/handles.ts";
import { E9_6_2, E9_7_2, E9_7_4 } from "../../finance/pcf/handles.ts";
import { E8_3_3, E8_3_5, E8_7_6 } from "../../it/pcf/handles.ts";
import { E3_2_2, E3_5_2 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_2_1, E4_2_3 } from "../../supply-chain/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { Governance } from "../../metamodel/head-nouns.ts";
import { Board } from "../../../records/types/board.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { FounderAgreement } from "../../../records/types/founder-agreement.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const GovernanceSummaryDocument = owed("governance-summary", "document-kind", "a document kind with no module yet", "governance summary");
const ChangeGovernanceRequest = owed("change-governance", "request", "a request kind with no module yet", "change governance");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GovernanceDisclosureDue = owed("governance-disclosure-due", "trigger", "a schedule with no module yet", "a disclosure that states governance falls due");
const GovernanceRecordChanged = owed("governance-record-changed", "trigger", "an event with no module yet", "a governance record changes");

// APQC PCF 8.0, element 11045, name: "Manage corporate governance policies"
// APQC PCF 8.0, element 11045, definition: "Administering the system of rules, practices, and processes through which a company is directed and controlled. Balance stakeholder interests including shareholders, management, customers, suppliers, financiers, government, and the community. Outline a strategy for achieving organizational goals, from action plans and internal controls to performance measurement and corporate disclosure."
// Ours, printed from the slots below, name: "Manage the governance of the business as a whole"
// Ours, printed from the slots below, definition: "Manage the governance of the business as a whole, so that decisions about the business as a whole are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the decision rights record and the board record. Who holds each decision is stated by the decision rights record and the delegation record. Each decision is held to the founder agreement record and the ownership record. Whether the rules are kept is seen from the decision record. A broken rule is answered by nothing, because no record says what follows when someone decides without the right to. The governance itself changes only by a change governance request that process 12.4.2 raises. It starts when a governance record changes or a disclosure that states governance falls due. It reads the decision rights, delegation, founder agreement, board and ownership records. It is held to the decision rights record. The external relationships agent performs it. It raises a change governance request. It compiles governance summary."
export const e12_4_2: Element = {
  id: "12.4.2", level: 3, parent: E12_4,
  pcf_id: 11045,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: Board, words: "the business as a whole" }, {
    decisions: proposed([{ record: DecisionRights }, { record: Board }], TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    rules: proposed([{ record: FounderAgreement }, { record: Ownership }], TEMPLATE_DRAFT),
    watching: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    remedy: proposed({ none: "no record says what follows when someone decides without the right to" }, TEMPLATE_DRAFT),
    amendment: proposed({ request: ChangeGovernanceRequest, raised_by: E12_4_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: GovernanceSummaryDocument, type: "compiled", place: "inside" },
    { record: ChangeGovernanceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: DecisionRights, place: "inside" },
    { record: Delegation, place: "inside" },
    { record: FounderAgreement, place: "inside" },
    { record: Board, place: "inside" },
    { record: Ownership, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GovernanceRecordChanged },
    { kind: "schedule", ref: GovernanceDisclosureDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_3_3,"kind":"control"},{"to":E8_3_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_6_2,"kind":"control"},{"to":E9_7_2,"kind":"control"},{"to":E9_7_4,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E13_2_2,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_2_2,"kind":"control"},{"to":E4_2_1,"kind":"control"},{"to":E4_2_3,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};
