// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_1, E6_2_2, E6_2_3, E6_3_2, E6_5_1_2 } from "./handles.ts";
import { E8_1_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E3_5_2, E3_5_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const HandlingSatisfactionComputation = owed("handling-satisfaction", "computation", "a computation with no module yet");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const CustomerExperienceStrategy = owed("customer-experience-strategy", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomerExperienceStrategyChanged = owed("customer-experience-strategy-changed", "trigger", "an event with no module yet", "the customer experience strategy changes");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");

// APQC PCF 8.0, element 20086, name: "Define customer service requirements across the enterprise"
// APQC PCF 8.0, element 20086, definition: "Identifying the customer service requirements across the organization, including the needs and expectations of different customer segments. Additionally this includes defining a set of behaviors, skills, and policies needed to provide customer service effectively across the enterprise."
// Ours, printed from the slots below, name: "Define each requirement of customer service for each kind of customer"
// Ours, printed from the slots below, definition: "Define each requirement of customer service for each kind of customer, so that whoever makes customer service for each kind of customer, and whoever checks it, mean the same thing by done. What must hold is stated by the support policy record. Where it comes from is stated by the customer experience strategy record, the stakeholder profile record and the obligation record. What must meet it is stated by the support policy record and the team plan record. By when it must hold is stated by nothing, because the support policy sets no date by which a requirement must hold. That it holds is shown by the support case record and handling satisfaction, which activity 6.5.1.2 computes. It is changed or dropped only by the decision rights record. It starts when the intake of a new business is finished or the customer experience strategy changes. It reads the customer experience strategy, stakeholder profile, segment, support case, product and obligation records. It is held to the venture phase and decision rights records. The customer service agent performs it. It writes the support policy record."
export const e6_1_1: Element = {
  id: "6.1.1", level: 3, parent: E6_1,
  pcf_id: 20086,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: SupportPolicy, words: "customer service for each kind of customer" }, {
    must_hold: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: CustomerExperienceStrategy }, { record: StakeholderProfile }, { record: Obligation }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: SupportPolicy }, { record: TeamPlan }], TEMPLATE_DRAFT),
    due: proposed({ none: "the support policy sets no date by which a requirement must hold" }, TEMPLATE_DRAFT),
    check: proposed([{ record: SupportCase }, { computed: HandlingSatisfactionComputation, from: E6_5_1_2 }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportPolicy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Segment, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: VenturePhaseControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: CustomerExperienceStrategyChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide customer service effectively across the enterprise", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_2_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E6_3_2,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E8_7_8,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
