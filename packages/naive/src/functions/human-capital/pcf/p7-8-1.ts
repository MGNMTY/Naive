// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_8, E7_8_2, E7_8_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { PlanTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { InternalTerms } from "../../../records/types/internal-terms.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SurveyScoreComputation = owed("survey-score", "computation", "a computation with no module yet");
const EmployeeCommunication = owed("employee-communication", "record-type", "the function views name it; its schema is not built");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PeriodStarted = owed("period-started", "trigger", "a schedule with no module yet", "a period starts");
const StrategyChanged = owed("strategy-changed", "trigger", "an event with no module yet", "the strategy changes");
const TeamPlanChanged = owed("team-plan-changed", "trigger", "an event with no module yet", "the team plan changes");

// APQC PCF 8.0, element 10529, name: "Develop employee communication plan"
// APQC PCF 8.0, element 10529, definition: "Creating a plan for managing communication among employees. Inform employees of direction. Counter resistance with change management approaches. Seek specific areas of input to the decision-making process. Seek varying degrees of involvement and co-creation."
// Ours, printed from the slots below, name: "Develop the plan for what employees are told and when"
// Ours, printed from the slots below, definition: "Develop the plan for what employees are told and when, so that those who work on what employees are told and when reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the employee communication record. Who does each part is stated by nothing, because no record says who does each part of the communication plan. By when each part is done is stated by the employee communication record. The money and hours it may use are stated by nothing, because no record sets the money or hours for telling employees things. What it takes for granted is stated by nothing, because no record says what the communication plan takes for granted. Whether it is on course is seen from survey score, which process 7.8.2 computes. It is approved only by the decision rights record. It starts when the strategy changes, the team plan changes or a period starts. It reads the goal, values, people and marketing brand records. It is held to the publication policy and internal terms records. The human capital agent performs it. It writes the employee communication record."
export const e7_8_1: Element = {
  id: "7.8.1", level: 3, parent: E7_8,
  pcf_id: 10529,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: EmployeeCommunication, words: "what employees are told and when" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    who: proposed({ none: "no record says who does each part of the communication plan" }, TEMPLATE_DRAFT),
    dates: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets the money or hours for telling employees things" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the communication plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: SurveyScoreComputation, from: E7_8_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EmployeeCommunication, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Values, place: "inside" },
    { record: People, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: InternalTerms, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: StrategyChanged },
    { kind: "event", ref: TeamPlanChanged },
    { kind: "schedule", ref: PeriodStarted },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_8_3,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
