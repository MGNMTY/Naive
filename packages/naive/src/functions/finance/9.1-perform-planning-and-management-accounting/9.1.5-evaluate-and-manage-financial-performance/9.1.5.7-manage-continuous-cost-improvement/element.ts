import { E9_1_4_2, E9_1_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CostDriverMeasures, CostDriverMeasuresComputation, Founder } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 10788, name: "Manage continuous cost improvement"
// APQC PCF 8.0, element 10788, definition: "Conducting activities to improve cost distribution regularly. Follow or adopt different ways of reducing costs."
// Ours, printed from the slots below, name: "Make each change to a paid service that costs too much"
// Ours, printed from the slots below, definition: "Make each change to a paid service that costs too much, so that a paid service that costs too much is altered on purpose, and what depended on the old way still works. What is altered is stated by the spend register record. Why it is made is stated by cost driver measures, which activity 9.1.4.2 computes and the budget record. Whom and what it touches is stated by the spend register record and the connection record. What could go wrong is stated by the connection record. How it is undone is stated by nothing, because no record says how a cancelled service is taken up again. It is approved only by the decision rights record. That it took hold is shown by the spend register record. It starts when a period ends or a new product is proposed. It reads the spend register, budget and cost driver measures records. It is held to the decision rights record. The founder performs it. It writes the spend register record."
export const e9_1_5_7: Element = {
  id: "9.1.5.7", level: 4, parent: E9_1_5,
  pcf_id: 10788,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: SpendRegister, words: "a paid service that costs too much" }, {
    from_to: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, { record: Budget }], TEMPLATE_DRAFT),
    touches: proposed([{ record: SpendRegister }, { record: Connection }], TEMPLATE_DRAFT),
    risk: proposed({ record: Connection }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a cancelled service is taken up again" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SpendRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: CostDriverMeasures, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_1_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve cost distribution regularly", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
