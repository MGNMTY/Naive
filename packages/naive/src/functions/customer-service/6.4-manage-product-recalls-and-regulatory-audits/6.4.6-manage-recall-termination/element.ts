import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4_9 } from "../../../assets/handles.ts";
import { E13_7_3 } from "../../../capabilities/handles.ts";
import { E6_4, E6_4_4, E6_4_5, E6_4_6 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CustomerServiceAgent, EndRecallDecision, FileReportRequest, PressReleaseRequest, RecallEffectiveness, RecallEffectivenessComputation, RecallNoticeDocument, StartRecallDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";

const RecallEffectivenessReachedLine = owed("recall-effectiveness-reached-line", "trigger", "an event with no module yet", "a recall's effectiveness reaches the line set when it was started");
const RegulatorClosedRecall = owed("regulator-closed-recall", "trigger", "an event with no module yet", "the regulator closes a recall");

// APQC PCF 8.0, element 20116, name: "Manage recall termination"
// APQC PCF 8.0, element 20116, definition: "Ending product recalls, communicating to the public and filing reports."
// Ours, printed from the slots below, name: "Make the decision about ending a recall"
// Ours, printed from the slots below, definition: "Make the decision about ending a recall, so that the choice about ending a recall is made once, by the one who may make it, for reasons that can be read later. The question is stated by the recall record. What could be chosen is stated by nothing, because no record lists what else could be done with an open recall. The options are judged by the start recall decision and the obligation record. What is known about each option is stated by the recall record and recall effectiveness, which process 6.4.5 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the recall record, the recall notice record, a request to file report that process 6.4.6 raises and a press release request that process 6.4.6 raises. It starts when a recall's effectiveness reaches the line set when it was started or the regulator closes a recall. It reads the recall, recall effectiveness and obligation records. It is held to the decision rights record. The customer service agent performs it. It writes the recall record. It records the end recall decision. It raises a request to file report and a press release request. It compiles recall notice."
export const e6_4_6: Element = {
  id: "6.4.6", level: 3, parent: E6_4,
  pcf_id: 20116,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: EndRecallDecision, words: "ending a recall" }, {
    question: proposed({ record: Recall }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record lists what else could be done with an open recall" }, TEMPLATE_DRAFT),
    criteria: proposed([{ decision: StartRecallDecision }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Recall }, { computed: RecallEffectivenessComputation, from: E6_4_5 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Recall }, { record: RecallNoticeDocument }, { request: FileReportRequest, raised_by: E6_4_6 }, { request: PressReleaseRequest, raised_by: E6_4_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EndRecallDecision, type: "stored", place: "inside" },
    { record: Recall, type: "stored", place: "inside" },
    { record: RecallNoticeDocument, type: "compiled", place: "inside" },
    { record: FileReportRequest, type: "stored", place: "inside" },
    { record: PressReleaseRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Recall, place: "inside" },
    { record: RecallEffectiveness, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RecallEffectivenessReachedLine },
    { kind: "event", ref: RegulatorClosedRecall },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E6_4_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
