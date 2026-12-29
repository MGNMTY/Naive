import { BUSINESS } from "../../../../core/element-id.ts";
import { E7_5, E7_5_1_7 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { EngagementAndRetentionIndicatorsComputation, HumanCapitalAgent, RetentionIndicatorCrossedLine, WorkforceProgramsDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { CompensationPlan } from "../../../../records/types/compensation-plan.record.ts";

const RewardsProgramNamed = owed("rewards-program-named", "trigger", "an event with no module yet", "the decision on total compensation and rewards names a program");

// APQC PCF 8.0, element 21439, name: "Manage employee assistance and retention"
// APQC PCF 8.0, element 21439, definition: "Managing activities centered around delivering programs to support work/life balance for employees; developing family support systems; reviewing retention and motivation indicators; and reviewing compensation plans."
// Ours, printed from the slots below, name: "Manage the program for helping people stay with the business"
// Ours, printed from the slots below, definition: "Manage the program for helping people stay with the business, so that the separate work on helping people stay with the business adds up to one lasting benefit. The benefit it serves is stated by the workforce programs decision. The work it holds together is stated by the compensation plan record. Who takes part is stated by the people record. The rules it runs by are stated by the compensation plan record. The money it may use is stated by the budget record. Whether the benefit comes is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It is changed or ended only by the decision rights record. It starts when the decision on total compensation and rewards names a program or retention indicators cross a line. It reads the compensation plan, people and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_3: Element = {
  id: "7.5.3", level: 3, parent: E7_5,
  pcf_id: 21439,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: People, words: "helping people stay with the business" }, {
    benefit: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RewardsProgramNamed },
    { kind: "event", ref: RetentionIndicatorCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support work / life balance for employees", DEFINITION_CUE, 0.91),
  arrows: derived(readersOfWhatItWrites),
};
