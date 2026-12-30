import { E8_3_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItRiskToleranceDecision, RiskEntryRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";

// APQC PCF 8.0, element 20711, name: "Establish and maintain risk management roles"
// APQC PCF 8.0, element 20711, definition: "Determine and maintain roles that are specialized in each risk areas and coordinating all risk management activities for IT function with due escalation structure."
// Ours, printed from the slots below, name: "Fill each role in the day-to-day handling of IT risk"
// Ours, printed from the slots below, definition: "Fill each role in the day-to-day handling of IT risk, so that every part of the day-to-day handling of IT risk has one holder who knows it is theirs. What its holder answers for is stated by the IT risk tolerance decision. What its holder may decide is stated by the decision rights record and the delegation record. What its holder must be able to do is stated by the role record. Who holds it is stated by the IT risk tolerance decision and the people record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no record names who stands in for a person who holds an IT risk role. It starts when the risk entry request is raised. It reads the risk, risk entry, org unit, decision rights and people records. It is held to the decision rights and delegation records. The founder performs it. It writes the org unit and decision rights records. It records the IT risk tolerance decision."
export const e8_3_1_5: Element = {
  id: "8.3.1.5", level: 4, parent: E8_3_1,
  pcf_id: 20711,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("fill", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: Role, words: "the day-to-day handling of IT risk" }, {
    does: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    may: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    needs: proposed({ record: Role }, TEMPLATE_DRAFT),
    holder: proposed([{ decision: ItRiskToleranceDecision }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a person who holds an IT risk role" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItRiskToleranceDecision, type: "stored", place: "inside" },
    { record: OrgUnit, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: RiskEntryRequest, place: "inside" },
    { record: OrgUnit, place: "inside" },
    { record: DecisionRights, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_3_1 },
    { ref: Delegation, source: E8_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
