import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_3 } from "../../../handles.ts";
import { JurisdictionControl, ProductsAgent, ReviewsDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { IpAsset } from "../../../../../records/types/ip-asset.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 19941, name: "Conduct mandatory and elective reviews"
// APQC PCF 8.0, element 19941, definition: "Conducting necessary performance reviews on enforcement of processes and steps to ensure protection. Determine policies and reviews for Manage patents, copyrights, and regulatory requirements [19985]."
// Ours, printed from the slots below, name: "Make the decision about which legal reviews a product goes through"
// Ours, printed from the slots below, definition: "Make the decision about which legal reviews a product goes through, so that the choice about which legal reviews a product goes through is made once, by the one who may make it, for reasons that can be read later. The question is stated by the reviews decision. What could be chosen is stated by the reviews decision. The options are judged by the obligation record and the risk record. What is known about each option is stated by the ip asset record and the product record. Who may decide is stated by the decision rights record. What follows from it is stated by the ip asset record. It starts when a capability moves to building, a new dependency appears in IT's configuration items or the renewal of an intellectual property asset falls due. It reads the ip asset, product, obligation and risk records. It is held to the decision rights and jurisdiction records. The products agent performs it. It writes the ip asset record. It records the reviews decision."
export const e2_1_3_1: Element = {
  id: "2.1.3.1", level: 4, parent: E2_1_3,
  pcf_id: 19941,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: IpAsset, words: "which legal reviews a product goes through" }, {
    question: proposed({ decision: ReviewsDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ReviewsDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Obligation }, { record: Risk }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: IpAsset }, { record: Product }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: IpAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: IpAsset, type: "stored", place: "inside" },
    { record: ReviewsDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IpAsset, place: "inside" },
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E2_1_3 },
    { ref: JurisdictionControl, source: E2_1_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
