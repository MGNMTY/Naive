import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../handles.ts";
import { Founder, RegulatorRelationshipRequest } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { AuthorityNotice } from "../../../../../records/types/authority-notice.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 16470, name: "Maintain relationships with regulators as appropriate"
// APQC PCF 8.0, element 16470, definition: "Developing and preserving relationships with the regulators, without compromising the legal basis of the relationship."
// Ours, printed from the slots below, name: "Maintain the relationship with each authority that regulates the business"
// Ours, printed from the slots below, definition: "Maintain the relationship with each authority that regulates the business, so that each authority that regulates the business and the business both keep getting what they stay for. The other side is stated by the authority notice record and the partner record. What the business gets from it is stated by the partner record. What the business owes them is stated by the obligation record and the authority notice record. Who speaks to them, and how often, is stated by the partner record and the authority notice record. What has passed between them is stated by the authority notice record and the filing record. How it stands now is seen from the authority notice record. It starts when the intake of a new business is finished, the weekly compliance check is due, a new lease is added, a new equity grant is added, a new permit is added, a new tax registration is added or a notice from an authority arrives. It reads the authority notice and relationship records. It is held to the publication policy and decision rights records. The founder performs it. It writes the authority notice record. It raises a regulator relationship request."
export const e11_2_2_9: Element = {
  id: "11.2.2.9", level: 4, parent: E11_2_2,
  pcf_id: 16470,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: AuthorityNotice, words: "each authority that regulates the business" }, {
    party: proposed([{ record: AuthorityNotice }, { record: Partner }], TEMPLATE_DRAFT),
    gives: proposed({ record: Partner }, TEMPLATE_DRAFT),
    owed: proposed([{ record: Obligation }, { record: AuthorityNotice }], TEMPLATE_DRAFT),
    contact: proposed([{ record: Partner }, { record: AuthorityNotice }], TEMPLATE_DRAFT),
    history: proposed([{ record: AuthorityNotice }, { record: Filing }], TEMPLATE_DRAFT),
    health: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AuthorityNotice, type: "stored", place: "inside" },
    { record: RegulatorRelationshipRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AuthorityNotice, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E11_2_2 },
    { ref: DecisionRights, source: E11_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
