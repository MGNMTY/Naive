// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E3, E3_5 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E9_1_5, E9_3_2 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { SalesOpportunity } from "../../metamodel/head-nouns.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContactingAPartyIsAPersonsActControl = owed("contacting-a-party-is-a-persons-act", "control", "a rule the function views name, with no module yet", "rule that contacting a party is a person's act");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FieldVisitHeld = owed("field-visit-held", "trigger", "an event with no module yet", "a field visit is held");

// APQC PCF 8.0, element 21428, name: "Perform field sales"
// APQC PCF 8.0, element 21428, definition: "Execution of sales within field/remote locations. This could be any location that is not part of a headquarters location."
// Ours, printed from the slots below, name: "Move along each sales opportunity with buyers met on visits away from the business"
// Ours, printed from the slots below, definition: "Move along each sales opportunity with buyers met on visits away from the business, so that the business spends its selling time on the sales to buyers met on visits away from the business it can win and wants to win. Who may buy is stated by the opportunity record and the relationship record. What they want to solve is stated by the stakeholder profile record and the opportunity record. What is offered, and at what price, is stated by the product record and the opportunity record. Who decides on their side, and by when, is stated by the opportunity record. Its likelihood is stated by the opportunity record. What it is worth to the business is stated by the opportunity record. What happens next is stated by the opportunity record and the interaction record. It starts when a field visit is held. It reads the opportunity, relationship, stakeholder profile, product and competitor records. It is held to the rule that contacting a party is a person's act. The founder performs it. It writes the interaction and opportunity records."
export const e3_5_7: Element = {
  id: "3.5.7", level: 3, parent: E3_5,
  pcf_id: 21428,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("move along", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SalesOpportunity, { of: Opportunity, words: "buyers met on visits away from the business" }, {
    customer: proposed([{ record: Opportunity }, { record: Relationship }], TEMPLATE_DRAFT),
    need: proposed([{ record: StakeholderProfile }, { record: Opportunity }], TEMPLATE_DRAFT),
    offer: proposed([{ record: Product }, { record: Opportunity }], TEMPLATE_DRAFT),
    buyer: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    chance: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    worth: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed([{ record: Opportunity }, { record: Interaction }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Interaction, type: "stored", place: "inside" },
    { record: Opportunity, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ContactingAPartyIsAPersonsActControl, source: E3 }], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: FieldVisitHeld }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
