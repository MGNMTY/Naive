import { E7_5_3_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { Budget } from "../../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { CompensationPlan } from "../../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 21709, name: "Manage transportation programs and services"
// APQC PCF 8.0, element 21709, definition: "Managing transportation-related programs and services provided to employees to support commuting, mobility, and work/life balance objectives."
// Ours, printed from the slots below, name: "Manage the program for employees' travel to and from work"
// Ours, printed from the slots below, definition: "Manage the program for employees' travel to and from work, so that the separate work on employees' travel to and from work adds up to one lasting benefit. The benefit it serves is stated by the compensation plan record. The work it holds together is stated by the compensation plan record. Who takes part is stated by the people record. The rules it runs by are stated by the compensation plan record. The money it may use is stated by the budget record. Whether the benefit comes is seen from nothing, because no reading says whether help with travel makes work easier to get to. It is changed or ended only by the decision rights record. It starts when the decision on total compensation and rewards names a program or retention indicators cross a line. It reads the compensation plan and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_3_1_2: Element = {
  id: "7.5.3.1.2", level: 5, parent: E7_5_3_1,
  pcf_id: 21709,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: CompensationPlan, words: "employees' travel to and from work" }, {
    benefit: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no reading says whether help with travel makes work easier to get to" }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support commuting", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
