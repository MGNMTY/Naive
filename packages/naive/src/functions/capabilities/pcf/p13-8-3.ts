// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_8, E13_8_1, E13_8_8 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { IdeaTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { PreRegistration } from "../../../records/types/pre-registration.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PreRegistrationBeforeResultsControl = owed("pre-registration-before-results", "control", "a rule the function views name, with no module yet", "pre-registration rule");
const AddOrReviseBetRequest = owed("add-or-revise-bet", "request", "a request kind with no module yet", "add or revise bet");
const AnalyticsProjectRequest = owed("analytics-project", "request", "a request kind with no module yet", "analytics project");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AnalyticsScopeSet = owed("analytics-scope-set", "trigger", "an event with no module yet", "the scope of the analytics project is set");

// APQC PCF 8.0, element 20960, name: "Develop and manage hypotheses"
// APQC PCF 8.0, element 20960, definition: "Creating theories that explain empirical data. Use the hypotheses to guide feature selection in the process of data collection."
// Ours, printed from the slots below, name: "State each idea for what the data may show"
// Ours, printed from the slots below, definition: "State each idea for what the data may show, so that a good idea for what the data may show is not lost, and a weak one is dropped early. The thing itself is stated by the bet record. Who had it is stated by the bet record. The need it would meet is stated by an analytics project request that process 13.8.1 raises. What it could be worth is stated by nothing, because nobody writes down what the answer would be worth. The cheapest way to find out is stated by the bet record and the pre registration record. Whether it is taken up, kept or dropped is stated by the bet record. It starts when the scope of the analytics project is set. It reads the bet and pre registration records. It is held to the pre-registration rule record. The capabilities agent performs it. It raises a request to add or revise bet."
export const e13_8_3: Element = {
  id: "13.8.3", level: 3, parent: E13_8,
  pcf_id: 20960,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("state", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Bet, words: "what the data may show" }, {
    what: proposed({ record: Bet }, TEMPLATE_DRAFT),
    from: proposed({ record: Bet }, TEMPLATE_DRAFT),
    need: proposed({ request: AnalyticsProjectRequest, raised_by: E13_8_1 }, TEMPLATE_DRAFT),
    worth: proposed({ none: "nobody writes down what the answer would be worth" }, TEMPLATE_DRAFT),
    test: proposed([{ record: Bet }, { record: PreRegistration }], TEMPLATE_DRAFT),
    fate: proposed({ record: Bet }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AddOrReviseBetRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Bet, place: "inside" },
    { record: PreRegistration, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PreRegistrationBeforeResultsControl, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalyticsScopeSet }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to guide feature selection in the process of data collection", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: proposed([{"to":E13_8_8,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
