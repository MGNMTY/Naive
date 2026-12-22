// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_1, E6_5_1_2 } from "./handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const HandlingSatisfactionComputation = owed("handling-satisfaction", "computation", "a computation with no module yet");
const BusinessWideChannelPolicyControl = owed("business-wide-channel-policy", "control", "a rule the function views name, with no module yet", "business-wide channel policy");
const ConsentControl = owed("consent", "control", "a rule the function views name, with no module yet", "consent");
const CustomerExperienceStrategy = owed("customer-experience-strategy", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ChannelVolumePassedForecast = owed("channel-volume-passed-forecast", "trigger", "an event with no module yet", "a support channel's volume crosses the forecast");
const ConnectionChanged = owed("connection-changed", "trigger", "an event with no module yet", "a connection changes");
const ServiceExperienceAccepted = owed("service-experience-accepted", "trigger", "an event with no module yet", "the customer service experience is accepted");

// APQC PCF 8.0, element 20088, name: "Define and manage customer service channel strategy"
// APQC PCF 8.0, element 20088, definition: "Define the channels and communication methods that will be used to deliver customer service, including phone, email, chat, social media, and in-person interactions."
// Ours, printed from the slots below, name: "Set the strategy for the channels customers use to get help"
// Ours, printed from the slots below, definition: "Set the strategy for the channels customers use to get help, so that the separate choices about the channels customers use to get help pull the same way. The goal it serves is stated by the customer experience strategy record. What stands in the way is stated by the support case record. The approach chosen is stated by the support policy record. What it chooses not to do is stated by nothing, because the support policy lists the channels it opens and not the ones it turned down. Why it should work is stated by the stakeholder profile record and the support case record. Whether it works is seen from the support case record and handling satisfaction, which activity 6.5.1.2 computes. It is settled, and changed, only by the decision rights record. It starts when the customer service experience is accepted, a connection changes or a support channel's volume crosses the forecast. It reads the support policy, connection, support case and stakeholder profile records. It is held to the business-wide channel policy, consent and publication policy records. The customer service agent performs it. It writes the support policy record."
export const e6_1_3: Element = {
  id: "6.1.3", level: 3, parent: E6_1,
  pcf_id: 20088,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.4), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Connection, words: "the channels customers use to get help" }, {
    end: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approach: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "the support policy lists the channels it opens and not the ones it turned down" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: StakeholderProfile }, { record: SupportCase }], TEMPLATE_DRAFT),
    progress: proposed([{ record: SupportCase }, { computed: HandlingSatisfactionComputation, from: E6_5_1_2 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportPolicy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: BusinessWideChannelPolicyControl, source: E6 },
    { ref: ConsentControl, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceExperienceAccepted },
    { kind: "event", ref: ConnectionChanged },
    { kind: "event", ref: ChannelVolumePassedForecast },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
