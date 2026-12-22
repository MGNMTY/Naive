// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_5, E7_5_5, E7_7_1, E7_7_7, E7_7_8 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_8_2, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E2_2_2, E2_2_3 } from "../../products/pcf/handles.ts";
import { E1_3_1 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { FeedbackTemplate } from "../../metamodel/head-nouns.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SuggestionThemesComputation = owed("suggestion-themes", "computation", "a computation with no module yet");
const EmployeeSuggestion = owed("employee-suggestion", "record-type", "the function views name it; its schema is not built");
const EmployeeSurvey = owed("employee-survey", "record-type", "the function views name it; its schema is not built");
const EmployeeSurveyResponse = owed("employee-survey-response", "record-type", "the function views name it; its schema is not built");
const SuggestionThemes = owed("suggestion-themes", "record-type", "a derived record type with no module yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const EmployeeSuggestionArrived = owed("employee-suggestion-arrived", "trigger", "an event with no module yet", "an employee suggestion arrives");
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
