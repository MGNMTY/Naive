import { E8_3_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItRiskToleranceDecision, RiskEntryRequest, RiskTreatmentStatusComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 20715, name: "Create IT risk mitigation strategies and approaches"
// APQC PCF 8.0, element 20715, definition: "Developing activities to improve performance opportunities and lessen threats in IT. Evolve strategies and policies to attain organizational objectives."
// Ours, printed from the slots below, name: "Set the strategy for bringing IT risk down to an acceptable level"
// Ours, printed from the slots below, definition: "Set the strategy for bringing IT risk down to an acceptable level, so that the separate choices about bringing IT risk down to an acceptable level pull the same way. The goal it serves is stated by the IT risk tolerance decision. What stands in the way is stated by the risk record. The approach chosen is stated by the control record. What it chooses not to do is stated by nothing, because no record says which ways of lowering a risk were turned down. Why it should work is stated by the risk record and the configuration item record. Whether it works is seen from risk treatment status, which activity 11.1.2.4 computes. It is settled, and changed, only by the decision rights record. It starts when the risk entry request is raised or the IT risk tolerance decision is taken. It reads the risk, obligation, configuration item, connection, risk entry and IT risk tolerance records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the control record."
export const e8_3_1_10: Element = {
  id: "8.3.1.10", level: 4, parent: E8_3_1,
  pcf_id: 20715,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Risk, words: "bringing IT risk down to an acceptable level" }, {
    end: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Risk }, TEMPLATE_DRAFT),
    approach: proposed({ record: Control }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says which ways of lowering a risk were turned down" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Risk }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    progress: proposed({ computed: RiskTreatmentStatusComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
    { record: RiskEntryRequest, place: "inside" },
    { record: ItRiskToleranceDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve performance opportunities and lessen threats in IT", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
