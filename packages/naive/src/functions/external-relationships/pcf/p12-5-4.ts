// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12, E12_5, E12_5_2, E12_5_5 } from "./handles.ts";
import { E13_6_5, E13_6_6, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { CommunicationTemplate } from "../../metamodel/head-nouns.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { PressRelease } from "../../../records/types/press-release.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Raise } from "../../../records/types/raise.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ConsentOfAnyCustomerNamedControl = owed("consent-of-any-customer-named", "control", "a rule the function views name, with no module yet", "consent of any customer named");
const ApproveTheTextDecision = owed("approve-the-text", "decision", "a decision kind with no module yet", "approve the text");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AnnounceableMilestoneRecorded = owed("announceable-milestone-recorded", "trigger", "an event with no module yet", "a milestone that may be announced is recorded");
const AnnounceableProductRecorded = owed("announceable-product-recorded", "trigger", "an event with no module yet", "a product that may be announced is recorded");
const AnnounceableRaiseRecorded = owed("announceable-raise-recorded", "trigger", "an event with no module yet", "a raise that may be announced is recorded");

// APQC PCF 8.0, element 11069, name: "Create press releases"
// APQC PCF 8.0, element 11069, definition: "Developing press releases to communicate developments and generate interest in the organization."
// Ours, printed from the slots below, name: "Write the communication about a piece of news for the press"
// Ours, printed from the slots below, definition: "Write the communication about a piece of news for the press, so that the people a piece of news for the press matters to know what they need to know, in time to use it. Whom it is for is stated by the relationship record. What it says is stated by the press release record and the marketing message record. In whose name it is sent is stated by the publication policy record and the press release record. Where and when it reaches them is stated by the publication policy record. What it changed is seen from the interaction record. It goes out only once approved by the publication policy record and the approve the text decision. It starts when a product that may be announced is recorded, a raise that may be announced is recorded or a milestone that may be announced is recorded. It reads the marketing message, marketing brand, product, money summary, raise and relationship records. It is held to the publication policy and consent of any customer named records. The external relationships agent performs it. It records the approve the text decision. It compiles press release."
export const e12_5_4: Element = {
  id: "12.5.4", level: 3, parent: E12_5,
  pcf_id: 11069,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: PressRelease, words: "a piece of news for the press" }, {
    audience: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    message: proposed([{ record: PressRelease }, { record: MarketingMessage }], TEMPLATE_DRAFT),
    sender: proposed([{ record: PublicationPolicy }, { record: PressRelease }], TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: PublicationPolicy }, { decision: ApproveTheTextDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PressRelease, type: "compiled", place: "inside" },
    { record: ApproveTheTextDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: MarketingMessage, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: Product, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Raise, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: ConsentOfAnyCustomerNamedControl, source: E12 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AnnounceableProductRecorded },
    { kind: "event", ref: AnnounceableRaiseRecorded },
    { kind: "event", ref: AnnounceableMilestoneRecorded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to communicate developments and generate interest in the organization", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E12_5_5,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E12_5_2,"kind":"input"},{"to":E13_6_7,"kind":"input"},{"to":E13_6_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
