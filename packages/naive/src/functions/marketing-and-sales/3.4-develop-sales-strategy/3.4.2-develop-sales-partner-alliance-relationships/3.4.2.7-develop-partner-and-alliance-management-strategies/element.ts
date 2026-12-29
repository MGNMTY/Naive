import { E3_4_2, E3_5_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AllianceProgramDecision, Founder, PartnerResultsComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

export const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10141, name: "Develop partner and alliance management strategies"
// APQC PCF 8.0, element 10141, definition: "Designing strategies for effectively managing, identifying, and countering any possible issues from the alliance partnerships formed. Create a strategic road map for managing the partnerships forged through Design alliance programs and methods for selecting and managing relationships [10139]. Determine where the alliance partnerships are headed, possible problems or pushback from the partners, how these issues might be countered, how these alliance partnerships would evolve in the future, any other business cases where these partnerships might be deployed, etc."
// Ours, printed from the slots below, name: "Develop the strategy for keeping sales partnerships working once they are formed"
// Ours, printed from the slots below, definition: "Develop the strategy for keeping sales partnerships working once they are formed, so that the separate choices about keeping sales partnerships working once they are formed pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the risk record. The approach chosen is stated by the alliance program decision. What it chooses not to do is stated by the alliance program decision. Why it should work is stated by the relationship record. Whether it works is seen from partner results, which activity 3.5.5.3 computes. It is settled, and changed, only by the decision rights record. It starts when the relationship record is written. It reads the relationship, risk, partner and contract records. It is held to the decision rights record. The founder performs it. It writes the decision record and contract records. It records the alliance program decision."
export const e3_4_2_7: Element = {
  id: "3.4.2.7", level: 4, parent: E3_4_2,
  pcf_id: 10141,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: AllianceProgramDecision, words: "keeping sales partnerships working once they are formed" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Risk }, TEMPLATE_DRAFT),
    approach: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    progress: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AllianceProgramDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Contract, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Partner, place: "inside" },
    { record: Contract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
