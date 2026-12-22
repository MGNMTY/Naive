// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_8, E13_8_1, E13_8_2 } from "./handles.ts";
import { E8_5_1, E8_5_2, E8_5_3, E8_6_2, E8_7_1 } from "../../it/pcf/handles.ts";
import { E3_3_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_2_2, E2_3_1 } from "../../products/pcf/handles.ts";
import { E11_4_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_8, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { E4_2_2 } from "../../supply-chain/pcf/handles.ts";
import { PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { NeedTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AnalyticsProjectRequest = owed("analytics-project", "request", "a request kind with no module yet", "analytics project");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const StakeholderQuestionAsked = owed("stakeholder-question-asked", "trigger", "a request with no module yet", "a stakeholder asks a question that the records cannot answer directly");

// APQC PCF 8.0, element 21459, name: "Identify needs from stakeholders"
// APQC PCF 8.0, element 21459, definition: "Gathering information from stakeholders prior to conducting analytics."
// Ours, printed from the slots below, name: "Write down each need of whoever asks what the records cannot answer"
// Ours, printed from the slots below, definition: "Write down each need of whoever asks what the records cannot answer, so that the business can tell which needs of whoever asks what the records cannot answer are worth meeting, and when one has been met. Who has it is stated by an analytics project request that process 13.8.1 raises. What is lacking is stated by an analytics project request that process 13.8.1 raises. Whether it is needed or wanted is stated by nothing, because the request does not say whether the answer is needed or only wanted. How often it is felt, and what it costs, is stated by the goal record and the strategic initiative record. How it is met today is stated by nothing, because no record answers the question today. That it is real is shown by the goal record, the strategic initiative record and the bet record. What would count as met is stated by an analytics project request that process 13.8.1 raises. It starts when a stakeholder asks a question that the records cannot answer directly. It reads the goal, strategic initiative and bet records. The capabilities agent performs it. It raises an analytics project request."
export const e13_8_1: Element = {
  id: "13.8.1", level: 3, parent: E13_8,
  pcf_id: 21459,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(NeedTemplate, { of: Project, words: "whoever asks what the records cannot answer" }, {
    who: proposed({ request: AnalyticsProjectRequest, raised_by: E13_8_1 }, TEMPLATE_DRAFT),
    lack: proposed({ request: AnalyticsProjectRequest, raised_by: E13_8_1 }, TEMPLATE_DRAFT),
    kind: proposed({ none: "the request does not say whether the answer is needed or only wanted" }, TEMPLATE_DRAFT),
    weight: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    met_today: proposed({ none: "no record answers the question today" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Goal }, { record: StrategicInitiative }, { record: Bet }], TEMPLATE_DRAFT),
    met_when: proposed({ request: AnalyticsProjectRequest, raised_by: E13_8_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AnalyticsProjectRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Bet, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: StakeholderQuestionAsked }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E8_5_1,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_3_1,"kind":"input"},{"to":E4_2_2,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E8_5_2,"kind":"input"},{"to":E8_5_3,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E8_7_1,"kind":"input"},{"to":E11_4_1,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
