import { E13_1_5, E13_4_1, E13_8_10, E13_8_2, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_5, E7_5_5, E7_7_1, E7_7_7, E7_7_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_2_2, E2_2_3 } from "../../../products/handles.ts";
import { EmployeeSuggestionArrived, EmployeeSurvey, EmployeeSurveyResponse, HumanCapitalAgent } from "../../../shared/owed.ts";
import { E1_3_1 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { EmployeeSuggestion } from "../../../../records/types/employee-suggestion.record.ts";

const SuggestionThemesComputation = owed("suggestion-themes", "computation", "a computation with no module yet");
const SuggestionThemes = owed("suggestion-themes", "record-type", "a derived record type with no module yet");
const EmployeeSurveyResponseArrived = owed("employee-survey-response-arrived", "trigger", "an event with no module yet", "an employee survey response arrives");

// APQC PCF 8.0, element 10530, name: "Manage/Collect employee suggestions and perform employee research"
// APQC PCF 8.0, element 10530, definition: "Procuring and handling suggestions from employees, and performing research on employees. Manage and analyze the programs that help the organization to tap into employee ideas for improving the organization's processes and/or products. Use surveys, focus groups, and other data-gathering methods to find out the attitudes, opinions, and feelings of members of an organization."
// Ours, printed from the slots below, name: "Draw together the feedback on the business as an employer"
// Ours, printed from the slots below, definition: "Draw together the feedback on the business as an employer, so that what people think of the business as an employer changes what the business does next. Who gave it is stated by the employee suggestion record and the employee survey response record. What it is about is stated by the employee suggestion record and the employee survey record. What they said is stated by the employee suggestion record and the employee survey response record. What it adds up to is stated by suggestion themes, which process 7.5.5 computes. What was done with it is stated by the employee suggestion record. It starts when an employee suggestion arrives or an employee survey response arrives. It reads the employee suggestion and employee survey response records. The human capital agent performs it. It computes suggestion themes."
export const e7_5_5: Element = {
  id: "7.5.5", level: 3, parent: E7_5,
  pcf_id: 10530,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("draw together", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: EmployeeSuggestion, words: "the business as an employer" }, {
    from: proposed([{ record: EmployeeSuggestion }, { record: EmployeeSurveyResponse }], TEMPLATE_DRAFT),
    about: proposed([{ record: EmployeeSuggestion }, { record: EmployeeSurvey }], TEMPLATE_DRAFT),
    says: proposed([{ record: EmployeeSuggestion }, { record: EmployeeSurveyResponse }], TEMPLATE_DRAFT),
    means: proposed({ computed: SuggestionThemesComputation, from: E7_5_5 }, TEMPLATE_DRAFT),
    answer: proposed({ record: EmployeeSuggestion }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SuggestionThemes, type: "computed", place: "inside", by: SuggestionThemesComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: EmployeeSuggestion, place: "inside" },
    { record: EmployeeSurveyResponse, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: EmployeeSuggestionArrived },
    { kind: "event", ref: EmployeeSurveyResponseArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E13_8_2,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
