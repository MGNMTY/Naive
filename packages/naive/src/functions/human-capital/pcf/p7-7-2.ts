// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_7, E7_7_7 } from "./handles.ts";
import { E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { RequestTemplate } from "../../metamodel/head-nouns.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EmployeeCase = owed("employee-case", "record-type", "the function views name it; its schema is not built");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const EmployeeInquiryMade = owed("employee-inquiry-made", "trigger", "a request with no module yet", "a person who works on the business asks a question");

// APQC PCF 8.0, element 10523, name: "Manage employee inquiry process"
// APQC PCF 8.0, element 10523, definition: "Handling instances where an employee believes that he/she has been inappropriately treated or he/she desires clarification. Encourage employees to inquire when needed. Record and clarify the issues for which the enquiry has been made."
// Ours, printed from the slots below, name: "Handle each request for an answer about how an employee is treated"
// Ours, printed from the slots below, definition: "Handle each request for an answer about how an employee is treated, so that whoever asks for an answer about how an employee is treated gets a fair answer in time. Who asks is stated by the employee case record. What is asked is stated by the employee case record. What entitles them to it is stated by the policy record. Who may answer it is stated by the delegation record. By when it is answered is stated by nothing, because no record says by when an employee's question is answered. The answer, and why, is stated by the employee case record. It starts when a person who works on the business asks a question. It reads the people and policy records. It is held to the delegation record. The human capital agent performs it. It writes the employee case record."
export const e7_7_2: Element = {
  id: "7.7.2", level: 3, parent: E7_7,
  pcf_id: 10523,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("handle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: EmployeeCase, words: "an answer about how an employee is treated" }, {
    asker: proposed({ record: EmployeeCase }, TEMPLATE_DRAFT),
    asked: proposed({ record: EmployeeCase }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when an employee's question is answered" }, TEMPLATE_DRAFT),
    answer: proposed({ record: EmployeeCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EmployeeCase, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: Delegation, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: EmployeeInquiryMade }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_7_7,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
