import { E13_1_5, E13_4_1, E13_4_2, E13_8_10, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_7, E7_7_1, E7_7_7, E7_7_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_2_2, E2_2_3 } from "../../../products/handles.ts";
import { EmployeeSuggestionArrived, HumanCapitalAgent } from "../../../shared/owed.ts";
import { E1_3_1 } from "../../../strategy/handles.ts";
import { People } from "../../../../records/types/people.record.ts";
import { EmployeeSuggestion } from "../../../../records/types/employee-suggestion.record.ts";

// APQC PCF 8.0, element 10530, name: "Manage/Collect employee suggestions and perform employee research"
// APQC PCF 8.0, element 10530, definition: "Procuring and handling suggestions from employees, and performing research on employees. Manage and analyze the programs that help the organization to tap into employee ideas for improving the organization's processes and/or products. Use surveys, focus groups, and other data-gathering methods to find out the attitudes, opinions, and feelings of members of an organization."
// Ours, printed from the slots below, name: "Collect from employees each idea for making the business better"
// Ours, printed from the slots below, definition: "Collect from employees each idea for making the business better, so that a good idea for making the business better is not lost, and a weak one is dropped early. The thing itself is stated by the employee suggestion record. Who had it is stated by the employee suggestion record. The need it would meet is stated by the employee suggestion record. What it could be worth is stated by nothing, because no record says what a suggestion could be worth. The cheapest way to find out is stated by nothing, because no record says how a suggestion is tried out cheaply. Whether it is taken up, kept or dropped is stated by the employee suggestion record. It starts when an employee suggestion arrives. It reads the people record. The human capital agent performs it. It writes the employee suggestion record."
export const e7_7_9: Element = {
  id: "7.7.9", level: 3, parent: E7_7,
  pcf_id: 10530,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("collect from employees", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: EmployeeSuggestion, words: "making the business better" }, {
    what: proposed({ record: EmployeeSuggestion }, TEMPLATE_DRAFT),
    from: proposed({ record: EmployeeSuggestion }, TEMPLATE_DRAFT),
    need: proposed({ record: EmployeeSuggestion }, TEMPLATE_DRAFT),
    worth: proposed({ none: "no record says what a suggestion could be worth" }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how a suggestion is tried out cheaply" }, TEMPLATE_DRAFT),
    fate: proposed({ record: EmployeeSuggestion }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: EmployeeSuggestion, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: People, place: "inside" }], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: EmployeeSuggestionArrived }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_4_2,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
