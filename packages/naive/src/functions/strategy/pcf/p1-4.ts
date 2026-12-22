// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { BusinessModelTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20944, name: "Develop and maintain business models"
// APQC PCF 8.0, element 20944, definition: "Establishing how an organization creates, delivers and captures value or makes profit. Identify the products or services that a business will sell, its target market, anticipated expenses, and other core aspects of its modus operandi. Revise the plan as required to reflect changing circumstances."
// Ours, printed from the slots below, name: "Develop and maintain the business model of the whole business"
// Ours, printed from the slots below, definition: "Develop and maintain the business model of the whole business, so that the whole business can be seen to earn more than it costs before it is built out. Who pays, and who uses, is stated by the stakeholder profile record and the validation pricing record. What they get is stated by the value proposition record. How it reaches them is stated by the business model record. How it earns is stated by the business model record. What it takes to run is stated by the business model record. What must be true for it to work is stated by the bet record. It starts when the value proposition is accepted, feedback arrives, the business model review set by its maintenance parameters falls due, a business model is first adopted or decision rights change. It reads the value proposition, stakeholder profile, constraints, product, budget, competitor, validation pricing, validation solution, validation feedback and money summary records. It is held to the business model governance, decision rights and delegation records. The strategy agent performs it. It writes the business model record. It records the business model governance decision."
export const e1_4: Element = {
  id: "1.4", level: 2, parent: E1,
  pcf_id: 20944,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("develop and maintain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessModelTemplate, { of: BusinessModel, words: "the whole business" }, {
    customers: proposed([{ record: StakeholderProfile }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    value: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    reaches: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    earns: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    takes: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    must_be_true: proposed({ record: Bet }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
