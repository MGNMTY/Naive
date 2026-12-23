import { E3_2_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { LintFinding } from "../../../../../records/types/lint-finding.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { PublishTerms } from "../../../../../records/types/publish-terms.record.ts";

// APQC PCF 8.0, element 18627, name: "Define communication guidelines and mechanisms"
// APQC PCF 8.0, element 18627, definition: "Establishing standardized procedures for effective communication that maximizes ROI, promotes brand awareness and respects customers. In its simplest form, it includes a message (what is to be said), a target (to whom the message is reaching) and a medium or a channel (where the message is to be said)."
// Ours, printed from the slots below, name: "Set the policy on public messages from the business"
// Ours, printed from the slots below, definition: "Set the policy on public messages from the business, so that every case of public messages from the business is decided the same way, without asking each time. The rules are stated by the publish terms record and the publication policy record. Whom and what they bind is stated by the publication policy record. The figures it fixes are stated by nothing, because neither the publishing rules nor the list of flagged names fixes a figure. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the lint finding record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because neither the publishing rules nor the list of flagged names has a date for its next reading. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the marketing brand and marketing message records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the publish terms record."
export const e3_2_6_8: Element = {
  id: "3.2.6.8", level: 4, parent: E3_2_6,
  pcf_id: 18627,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: PublishTerms, words: "public messages from the business" }, {
    rules: proposed([{ record: PublishTerms }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    binds: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    limits: proposed({ none: "neither the publishing rules nor the list of flagged names fixes a figure" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: LintFinding }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "neither the publishing rules nor the list of flagged names has a date for its next reading" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PublishTerms, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingBrand, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_2_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
