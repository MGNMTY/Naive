// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_1, E6_2_1, E6_2_2, E6_2_3, E6_5_1_2 } from "./handles.ts";
import { E8_1_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E3_5_2, E3_5_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_1, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CustomerExperience } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const HandlingSatisfactionComputation = owed("handling-satisfaction", "computation", "a computation with no module yet");
const CustomerExperienceStrategy = owed("customer-experience-strategy", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BrandChanged = owed("brand-changed", "trigger", "an event with no module yet", "the brand changes");
const ServiceRequirementsAccepted = owed("service-requirements-accepted", "trigger", "an event with no module yet", "the customer service requirements are accepted");

// APQC PCF 8.0, element 20087, name: "Define customer service experience"
// APQC PCF 8.0, element 20087, definition: "Communicating how customer service interactions are handled including what is expected when engaging the customer. Relate service level expectations to the workforce. Ensure positive customer experience."
// Ours, printed from the slots below, name: "Design the customer experience of people who contact customer service"
// Ours, printed from the slots below, definition: "Design the customer experience of people who contact customer service, so that people who contact customer service find dealing with the business easy, and come back. The one it belongs to is stated by the stakeholder profile record and the segment record. What they go through is stated by the support policy record. How it goes for them is seen from handling satisfaction, which activity 6.5.1.2 computes. Where it fails them is stated by the support case record. What the business does behind each stage is stated by the support policy record and the team plan record. It starts when the customer service requirements are accepted or the brand changes. It reads the support policy, customer experience strategy, stakeholder profile and marketing brand records. It is held to the decision rights record. The customer service agent performs it. It writes the support policy record."
export const e6_1_2: Element = {
  id: "6.1.2", level: 3, parent: E6_1,
  pcf_id: 20087,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.52), content: proposed("design", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CustomerExperience, { of: SupportPolicy, words: "people who contact customer service" }, {
    who: proposed([{ record: StakeholderProfile }, { record: Segment }], TEMPLATE_DRAFT),
    stages: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    feels: proposed({ computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
    breaks: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    behind: proposed([{ record: SupportPolicy }, { record: TeamPlan }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportPolicy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceRequirementsAccepted },
    { kind: "event", ref: BrandChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E6_2_3,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_1,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
