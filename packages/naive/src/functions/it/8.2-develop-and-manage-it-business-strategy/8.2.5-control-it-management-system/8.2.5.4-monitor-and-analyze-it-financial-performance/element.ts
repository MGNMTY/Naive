import { E8_2_5, E8_2_5_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItMeasuresAndAllocationDecision, ItSpend, ItSpendComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20686, name: "Monitor and analyze IT financial performance"
// APQC PCF 8.0, element 20686, definition: "Checking and analyzing predetermined financial targets and timelines of IT management system. Monitoring their profitability, feasibility, and consistency. Study the revenues generated."
// Ours, printed from the slots below, name: "Track the cost of IT"
// Ours, printed from the slots below, definition: "Track the cost of IT, so that the business knows what IT really takes, and whether it is worth it. The amount is stated by it spend, which activity 8.2.5.4 computes. What makes it go up or down is stated by the spend register record. What it buys is stated by the spend register record and the connection record. What it is charged to is stated by the spend register record. What is done about it is stated by the IT measures and allocation decision. It starts when a period ends or IT spend crosses a line. It reads the spend register, connection and budget records. It is held to the decision rights record. The IT agent performs it. It computes it spend."
export const e8_2_5_4: Element = {
  id: "8.2.5.4", level: 4, parent: E8_2_5,
  pcf_id: 20686,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: SpendRegister, words: "IT" }, {
    amount: proposed({ computed: ItSpendComputation, from: E8_2_5_4 }, TEMPLATE_DRAFT),
    cause: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    buys: proposed([{ record: SpendRegister }, { record: Connection }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSpend, type: "computed", place: "inside", by: ItSpendComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
