import { E7_2_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ConsentLimitsControl, HumanCapitalAgent, SelectionDecision } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { BackgroundCheck } from "../../../../../records/types/background-check.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10460, name: "Obtain candidate background information"
// APQC PCF 8.0, element 10460, definition: "Conducting a background investigation on the candidates with the objective of gathering and compiling criminal, commercial, medical, and financial information."
// Ours, printed from the slots below, name: "Obtain the information about a candidate's background"
// Ours, printed from the slots below, definition: "Obtain the information about a candidate's background, so that anyone who may see it can rely on what is on record about a candidate's background. What it says is stated by the relationship record. Where it comes from is stated by the relationship record. What it is used for is stated by the selection decision. That it is right is shown by the relationship record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when a candidate enters the pool or a retention date passes. It reads the relationship and obligation records. It is held to the consent rule record. The human capital agent performs it. It writes the background check record."
export const e7_2_5_1: Element = {
  id: "7.2.5.1", level: 4, parent: E7_2_5,
  pcf_id: 10460,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.69), content: proposed("obtain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "a candidate's background" }, {
    holds: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    source: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    used_for: proposed({ decision: SelectionDecision }, TEMPLATE_DRAFT),
    correct: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: BackgroundCheck, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E7_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
