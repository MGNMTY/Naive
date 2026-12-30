import { E13_8, E13_8_2 } from "../../handles.ts";
import { E8_5_1, E8_5_2, E8_5_3, E8_6_2, E8_7_1 } from "../../../it/handles.ts";
import { E3_3_1 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { NeedTemplate } from "../../../metamodel/head-nouns.ts";
import { PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_2_2, E2_3_1 } from "../../../products/handles.ts";
import { E11_4_1 } from "../../../risk-and-compliance/handles.ts";
import { E5_1_2, E5_3_1 } from "../../../service-delivery/handles.ts";
import { CapabilitiesAgent } from "../../../shared/owed.ts";
import { E1_2_8, E1_3_1 } from "../../../strategy/handles.ts";
import { E4_2_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";

const StakeholderQuestionAsked = owed("stakeholder-question-asked", "trigger", "a request with no module yet", "a stakeholder asks a question that the records cannot answer directly");

// APQC PCF 8.0, element 21459, name: "Identify needs from stakeholders"
// APQC PCF 8.0, element 21459, definition: "Gathering information from stakeholders prior to conducting analytics."
// Ours, printed from the slots below, name: "Write down each need of whoever asks what the records cannot answer"
// Ours, printed from the slots below, definition: "Write down each need of whoever asks what the records cannot answer, so that the business can tell which needs of whoever asks what the records cannot answer are worth meeting, and when one has been met. Who has it is stated by the project record. What is lacking is stated by the project record. Whether it is needed or wanted is stated by nothing, because the request does not say whether the answer is needed or only wanted. How often it is felt, and what it costs, is stated by the goal record and the strategic initiative record. How it is met today is stated by nothing, because no record answers the question today. That it is real is shown by the goal record, the strategic initiative record and the bet record. What would count as met is stated by the project record. It starts when a stakeholder asks a question that the records cannot answer directly. It reads the goal, strategic initiative and bet records. The capabilities agent performs it. It writes the project, decision record and project stakeholder register records."
export const e13_8_1: Element = {
  id: "13.8.1", level: 3, parent: E13_8,
  pcf_id: 21459,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(NeedTemplate, { of: Project, words: "whoever asks what the records cannot answer" }, {
    who: proposed({ record: Project }, TEMPLATE_DRAFT),
    lack: proposed({ record: Project }, TEMPLATE_DRAFT),
    kind: proposed({ none: "the request does not say whether the answer is needed or only wanted" }, TEMPLATE_DRAFT),
    weight: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    met_today: proposed({ none: "no record answers the question today" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Goal }, { record: StrategicInitiative }, { record: Bet }], TEMPLATE_DRAFT),
    met_when: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Project, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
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
