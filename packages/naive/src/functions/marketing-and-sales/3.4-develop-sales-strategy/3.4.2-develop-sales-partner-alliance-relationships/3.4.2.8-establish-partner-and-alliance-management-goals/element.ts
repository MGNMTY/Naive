import { E3_4_2, E3_5_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AllianceProgramDecision, MarketingAndSalesAgent, PartnerResultsComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10142, name: "Establish partner and alliance management goals"
// APQC PCF 8.0, element 10142, definition: "Setting targets for organizational achievement. This includes what the organization aims to achieve from and how it wishes to manage both the individual partners and the alliance as a whole. Set immediate through long-term goals including revenue targets, market penetration, footfall numbers, and geographical coverage."
// Ours, printed from the slots below, name: "Set each goal for what each sales partner should bring in"
// Ours, printed from the slots below, definition: "Set each goal for what each sales partner should bring in, so that everyone working on what each sales partner should bring in can tell what is meant to become true, and whether it has. What is true once it is met is stated by the partner agreement record. The figure that shows it is stated by partner results, which activity 3.5.5.3 computes. The date it is meant for is stated by the partner agreement record. Who answers for it is stated by the partner record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the alliance program decision is taken or the relationship record is written. It reads the alliance program, relationship and segment records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the partner agreement record."
export const e3_4_2_8: Element = {
  id: "3.4.2.8", level: 4, parent: E3_4_2,
  pcf_id: 10142,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Contract, words: "what each sales partner should bring in" }, {
    true_when: proposed({ record: Contract }, TEMPLATE_DRAFT),
    measure: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
    due: proposed({ record: Contract }, TEMPLATE_DRAFT),
    owner: proposed({ record: Partner }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Contract, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AllianceProgramDecision, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
