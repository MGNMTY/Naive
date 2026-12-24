import { E9_8_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 10916, name: "Assign roles and responsibility for internal controls"
// APQC PCF 8.0, element 10916, definition: "Defining roles, responsibilities, and accountabilities for effectiveness and proficiency of operations and reliability of financial reporting."
// Ours, printed from the slots below, name: "Assign each role in keeping the checks on the books and the money"
// Ours, printed from the slots below, definition: "Assign each role in keeping the checks on the books and the money, so that every part of keeping the checks on the books and the money has one holder who knows it is theirs. What its holder answers for is stated by the control record. What its holder may decide is stated by the decision rights record and the delegation record. What its holder must be able to do is stated by nothing, because a control names its owner but not what the owner must be able to do. Who holds it is stated by the control record and the people record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no record says who stands in when a control's owner is away. It starts when the intake of a new business is finished, the venture phase moves or decision rights change. It reads the process, risk and people records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the control record."
export const e9_8_1_3: Element = {
  id: "9.8.1.3", level: 4, parent: E9_8_1,
  pcf_id: 10916,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: Control, words: "keeping the checks on the books and the money" }, {
    does: proposed({ record: Control }, TEMPLATE_DRAFT),
    may: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    needs: proposed({ none: "a control names its owner but not what the owner must be able to do" }, TEMPLATE_DRAFT),
    holder: proposed([{ record: Control }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record says who stands in when a control's owner is away" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Risk, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_8_1 },
    { ref: Delegation, source: E9_8_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
