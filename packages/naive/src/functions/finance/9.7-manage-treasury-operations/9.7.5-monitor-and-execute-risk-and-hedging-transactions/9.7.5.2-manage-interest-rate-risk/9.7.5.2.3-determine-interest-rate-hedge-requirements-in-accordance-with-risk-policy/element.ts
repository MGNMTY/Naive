import { E9_7_5_2, E9_7_5_2_2, E9_7_5_2_3 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Exposure, ExposureComputation, FinanceAgent, HedgingPolicyControl } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../../../../records/types/financial-instrument.record.ts";
import { Policy } from "../../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 19577, name: "Determine interest rate hedge requirements in accordance with risk policy"
// APQC PCF 8.0, element 19577, definition: "Deciding the requirements on interest rate investments that are made by trading in futures or options market, on the basis of the accepted risk policy."
// Ours, printed from the slots below, name: "Set each requirement of cover against a change in interest rates"
// Ours, printed from the slots below, definition: "Set each requirement of cover against a change in interest rates, so that whoever makes cover against a change in interest rates, and whoever checks it, mean the same thing by done. What must hold is stated by exposure, which task 9.7.5.2.3 computes. Where it comes from is stated by the policy record and the risk record. What must meet it is stated by the financial instrument record. By when it must hold is stated by nothing, because no record says by when the cover must be in place. That it holds is shown by exposure, which task 9.7.5.2.2 computes. It is changed or dropped only by the decision rights record. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the exposure and risk records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_2_3: Element = {
  id: "9.7.5.2.3", level: 5, parent: E9_7_5_2,
  pcf_id: 19577,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Exposure, words: "cover against a change in interest rates" }, {
    must_hold: proposed({ computed: ExposureComputation, from: E9_7_5_2_3 }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Policy }, { record: Risk }], TEMPLATE_DRAFT),
    met_by: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when the cover must be in place" }, TEMPLATE_DRAFT),
    check: proposed({ computed: ExposureComputation, from: E9_7_5_2_2 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9_7_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
