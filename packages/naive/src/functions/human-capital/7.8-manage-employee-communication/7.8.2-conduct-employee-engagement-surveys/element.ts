import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_5, E13_4_1, E13_8_10, E13_8_11, E13_8_3, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_5_3, E7_7_1, E7_7_7, E7_7_8, E7_8, E7_8_2 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { EmployeeSurvey, EmployeeSurveyResponse, HumanCapitalAgent, RetentionIndicatorCrossedLine, SurveyScoreComputation } from "../../../shared/owed.ts";
import { E1_3_1 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Consent } from "../../../../records/types/consent.record.ts";
import { EmployeeCommunication } from "../../../../records/types/employee-communication.record.ts";
import { People } from "../../../../records/types/people.record.ts";

const SurveyScore = owed("survey-score", "record-type", "a derived record type with no module yet");
const EmployeeSurveyDue = owed("employee-survey-due", "trigger", "a schedule with no module yet", "the communication plan's survey date arrives");

// APQC PCF 8.0, element 16944, name: "Conduct employee engagement surveys"
// APQC PCF 8.0, element 16944, definition: "Questioning employees to ascertain overall workplace satisfaction."
// Ours, printed from the slots below, name: "Ask for the feedback on what it is like to work here"
// Ours, printed from the slots below, definition: "Ask for the feedback on what it is like to work here, so that what people think of what it is like to work here changes what the business does next. Who gave it is stated by the employee survey response record. What it is about is stated by the employee survey record. What they said is stated by the employee survey response record. What it adds up to is stated by survey score, which process 7.8.2 computes. What was done with it is stated by nothing, because no record says what was done with the answers to a survey. It starts when the communication plan's survey date arrives or retention indicators cross a line. It reads the people and employee communication records. It is held to the consent record. The human capital agent performs it. It writes the employee survey and employee survey response records. It computes survey score."
export const e7_8_2: Element = {
  id: "7.8.2", level: 3, parent: E7_8,
  pcf_id: 16944,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: EmployeeSurvey, words: "what it is like to work here" }, {
    from: proposed({ record: EmployeeSurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: EmployeeSurvey }, TEMPLATE_DRAFT),
    says: proposed({ record: EmployeeSurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: SurveyScoreComputation, from: E7_8_2 }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says what was done with the answers to a survey" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EmployeeSurvey, type: "stored", place: "inside" },
    { record: EmployeeSurveyResponse, type: "stored", place: "inside" },
    { record: SurveyScore, type: "computed", place: "inside", by: SurveyScoreComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: EmployeeCommunication, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: Consent, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: EmployeeSurveyDue },
    { kind: "event", ref: RetentionIndicatorCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E7_5_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
