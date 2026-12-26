import { E3_4_2, E3_5_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AllianceProgramDecision, Founder, PartnerResultsComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 18629, name: "Establish partner and alliance agreements"
// APQC PCF 8.0, element 18629, definition: "Setting up strategic alliances with key trade partners and ratifying partnership agreements."
// Ours, printed from the slots below, name: "Sign the agreement on selling together with a chosen partner"
// Ours, printed from the slots below, definition: "Sign the agreement on selling together with a chosen partner, so that each side knows what it promised about selling together with a chosen partner, and can hold the other to it. Who is bound is stated by the partner agreement record and the party record. What each side must do is stated by the partner agreement record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the partner agreement record. Whether it is kept is seen from partner results, which activity 3.5.5.3 computes and the obligation record. What follows when it is not kept is stated by the obligation record. It starts when the relationship record is written or the alliance program decision is taken. It reads the partner agreement, relationship, alliance program, obligation and risk records. It is held to the publication policy and decision rights records. The founder performs it. It writes the partner agreement record."
export const e3_4_2_9: Element = {
  id: "3.4.2.9", level: 4, parent: E3_4_2,
  pcf_id: 18629,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("sign", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: Contract, words: "selling together with a chosen partner" }, {
    parties: proposed([{ record: Contract }, { record: Party }], TEMPLATE_DRAFT),
    promises: proposed({ record: Contract }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: Contract }, TEMPLATE_DRAFT),
    kept: proposed([{ computed: PartnerResultsComputation, from: E3_5_5_3 }, { record: Obligation }], TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Contract, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Contract, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: AllianceProgramDecision, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_4_2 },
    { ref: DecisionRights, source: E3_4_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
