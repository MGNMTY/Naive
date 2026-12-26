import { E3_5_5, E3_5_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, MarketingAndSalesAgent, PartnerResultsComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 14209, name: "Manage sales partner/alliance master data"
// APQC PCF 8.0, element 14209, definition: "Managing the repository of data relating to the organization's partners/alliances over time. Store, maintain, access, revise, and use all data on partners/alliances. Manage data. Ensure its security. Determine legitimate use cases that are beneficial to the organization."
// Ours, printed from the slots below, name: "Manage the information about each sales partner"
// Ours, printed from the slots below, definition: "Manage the information about each sales partner, so that anyone who may see it can rely on what is on record about each sales partner. What it says is stated by the relationship record, the partner agreement record and the partner record. Where it comes from is stated by the relationship record and the partner agreement record. What it is used for is stated by partner results, which activity 3.5.5.3 computes and the partner agreement record. That it is right is shown by the party record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when a partner agreement is signed or a partner's review falls due. It reads the relationship and partner agreement records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the relationship record."
export const e3_5_5_4: Element = {
  id: "3.5.5.4", level: 4, parent: E3_5_5,
  pcf_id: 14209,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "each sales partner" }, {
    holds: proposed([{ record: Relationship }, { record: Contract }, { record: Partner }], TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: Contract }], TEMPLATE_DRAFT),
    used_for: proposed([{ computed: PartnerResultsComputation, from: E3_5_5_3 }, { record: Contract }], TEMPLATE_DRAFT),
    correct: proposed({ record: Party }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: Contract, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Contract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
