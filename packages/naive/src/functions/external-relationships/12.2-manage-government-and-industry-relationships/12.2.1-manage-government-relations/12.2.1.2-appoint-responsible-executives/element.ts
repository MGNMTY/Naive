import { E12_2_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ResponsibleExecutiveDecision } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12870, name: "Appoint responsible executives"
// APQC PCF 8.0, element 12870, definition: "Assigning executive level resources to manage, grow, and drive relationships with government bodies."
// Ours, printed from the slots below, name: "Make the decision about who leads each government relationship"
// Ours, printed from the slots below, definition: "Make the decision about who leads each government relationship, so that the choice about who leads each government relationship is made once, by the one who may make it, for reasons that can be read later. The question is stated by the responsible executive decision. What could be chosen is stated by the people record. The options are judged by the delegation record. What is known about each option is stated by the people record and the relationship record. Who may decide is stated by the decision rights record. What follows from it is stated by the relationship record. It starts when a rule that affects the business is named by an obligation or a risk, an authority that affects the business is named by an obligation or a risk or a relationship's review falls due. It reads the obligation, relationship and people records. It is held to the decision rights and delegation records. The founder performs it. It writes the relationship record. It records the responsible executive decision."
export const e12_2_1_2: Element = {
  id: "12.2.1.2", level: 4, parent: E12_2_1,
  pcf_id: 12870,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Relationship, words: "who leads each government relationship" }, {
    question: proposed({ decision: ResponsibleExecutiveDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: People }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { record: Relationship }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ResponsibleExecutiveDecision, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E12_2_1 },
    { ref: Delegation, source: E12_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
