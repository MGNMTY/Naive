// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_5_3, E7_7, E7_7_1, E7_7_7_5, E7_7_8, E7_7_8_1, E7_7_8_2, E7_7_8_3 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_7_1, E13_7_3, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E9_1_2 } from "../../finance/pcf/handles.ts";
import { E1_1_5, E1_2_5, E1_2_7, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, InformationTemplate, KnowledgeTemplate } from "../../metamodel/head-nouns.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const WorkforceAnalysisComputation = owed("workforce-analysis", "computation", "a computation with no module yet");
const WorkforceInsightsComputation = owed("workforce-insights", "computation", "a computation with no module yet");
const WorkforceAnalysis = owed("workforce-analysis", "record-type", "a derived record type with no module yet");
const WorkforceInsights = owed("workforce-insights", "record-type", "a derived record type with no module yet");
const SendInsightsRequest = owed("send-insights", "request", "a request kind with no module yet", "send insights");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const WorkforceAnalysisDesignAccepted = owed("workforce-analysis-design-accepted", "trigger", "an event with no module yet", "a workforce analysis design is accepted");

// APQC PCF 8.0, element 21447, name: "Implement workforce analytics"
// APQC PCF 8.0, element 21447, definition: "Transform, develop, and communicate workforce data into analytics in support of organizational requirements."
// Ours, printed from the slots below, name: "Draw out and share the knowledge about the workforce"
// Ours, printed from the slots below, definition: "Draw out and share the knowledge about the workforce, so that what was learned about the workforce is used by those who were not there. What was learned is stated by workforce insights, which activity 7.7.8.2 computes. That it is so is shown by workforce analysis, which activity 7.7.7.5 computes. When it applies is stated by nothing, because no record says when a finding about the workforce applies. Who knows it is stated by nothing, because no record says who knows what was found. Others find it through a request to send insights that activity 7.7.8.3 raises. When it stops being true is stated by nothing, because no record says when a finding about the workforce stops being true. It starts when a workforce analysis design is accepted. It reads the workforce analysis and people records. It is held to the publication policy record. The human capital agent performs it. It raises a request to send insights. It computes workforce insights."
export const e7_7_8: Element = {
  id: "7.7.8", level: 3, parent: E7_7,
  pcf_id: 21447,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("draw out and share", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: WorkforceInsightsComputation, words: "the workforce" }, {
    learned: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_5 }, TEMPLATE_DRAFT),
    applies: proposed({ none: "no record says when a finding about the workforce applies" }, TEMPLATE_DRAFT),
    holder: proposed({ none: "no record says who knows what was found" }, TEMPLATE_DRAFT),
    reached: proposed({ request: SendInsightsRequest, raised_by: E7_7_8_3 }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when a finding about the workforce stops being true" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkforceInsights, type: "computed", place: "inside", by: WorkforceInsightsComputation },
    { record: SendInsightsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: WorkforceAnalysisDesignAccepted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_2_5,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_7_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E1_1_5,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E7_5_3,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 21448, name: "Transform workforce analysis data"
// APQC PCF 8.0, element 21448, definition: "Logically and statistically validate collected or purchased data in support of analytics needs"
// Ours, printed from the slots below, name: "Check and prepare the information about the workforce, before it is analyzed"
// Ours, printed from the slots below, definition: "Check and prepare the information about the workforce, before it is analyzed, so that anyone who may see it can rely on what is on record about the workforce, before it is analyzed. What it says is stated by workforce insights, which activity 7.7.8.1 computes. Where it comes from is stated by workforce analysis, which activity 7.7.7.5 computes. What it is used for is stated by workforce insights, which activity 7.7.8.2 computes. That it is right is shown by workforce insights, which activity 7.7.8.1 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long prepared data is kept. It starts when a workforce analysis design is accepted. It reads the workforce analysis and people records. It is held to the publication policy record. The human capital agent performs it. It computes workforce insights."
export const e7_7_8_1: Element = {
  id: "7.7.8.1", level: 4, parent: E7_7_8,
  pcf_id: 21448,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("check and prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: WorkforceInsightsComputation, words: "the workforce, before it is analyzed" }, {
    holds: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_1 }, TEMPLATE_DRAFT),
    source: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_5 }, TEMPLATE_DRAFT),
    used_for: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    correct: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_1 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long prepared data is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceInsights, type: "computed", place: "inside", by: WorkforceInsightsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21449, name: "Develop insights into workforce analytics outcomes"
// APQC PCF 8.0, element 21449, definition: "Synthesize insights from workforce analytics data"
// Ours, printed from the slots below, name: "Draw out the knowledge about what the figures on the workforce mean"
// Ours, printed from the slots below, definition: "Draw out the knowledge about what the figures on the workforce mean, so that what was learned about what the figures on the workforce mean is used by those who were not there. What was learned is stated by workforce insights, which activity 7.7.8.2 computes. That it is so is shown by workforce insights, which activity 7.7.8.1 computes. When it applies is stated by nothing, because no record says when such a finding applies. Who knows it is stated by nothing, because no record says who knows what the figures mean. Others find it through a request to send insights that activity 7.7.8.3 raises. When it stops being true is stated by nothing, because no record says when such a finding stops being true. It starts when a workforce analysis design is accepted. It reads the workforce analysis and workforce insights records. It is held to the publication policy record. The human capital agent performs it. It computes workforce insights."
export const e7_7_8_2: Element = {
  id: "7.7.8.2", level: 4, parent: E7_7_8,
  pcf_id: 21449,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("draw out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: WorkforceInsightsComputation, words: "what the figures on the workforce mean" }, {
    learned: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_1 }, TEMPLATE_DRAFT),
    applies: proposed({ none: "no record says when such a finding applies" }, TEMPLATE_DRAFT),
    holder: proposed({ none: "no record says who knows what the figures mean" }, TEMPLATE_DRAFT),
    reached: proposed({ request: SendInsightsRequest, raised_by: E7_7_8_3 }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when such a finding stops being true" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceInsights, type: "computed", place: "inside", by: WorkforceInsightsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: WorkforceInsights, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21450, name: "Communicate workforce analysis outcomes"
// APQC PCF 8.0, element 21450, definition: "Summarize, package, and distribute results of workforce analysis."
// Ours, printed from the slots below, name: "Send the communication about what a study of the workforce found"
// Ours, printed from the slots below, definition: "Send the communication about what a study of the workforce found, so that the people what a study of the workforce found matters to know what they need to know, in time to use it. Whom it is for is stated by nothing, because no record says who must hear what a study found. What it says is stated by workforce insights, which activity 7.7.8.2 computes. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by a request to send insights that activity 7.7.8.3 raises. What it changed is seen from nothing, because no reading says whether anyone acted on what a study found. It goes out only once approved by the publication policy record. It starts when the workforce insights record is written. It reads the workforce insights record. It is held to the publication policy record. The human capital agent performs it. It raises a request to send insights."
export const e7_7_8_3: Element = {
  id: "7.7.8.3", level: 4, parent: E7_7_8,
  pcf_id: 21450,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: WorkforceInsightsComputation, words: "what a study of the workforce found" }, {
    audience: proposed({ none: "no record says who must hear what a study found" }, TEMPLATE_DRAFT),
    message: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ request: SendInsightsRequest, raised_by: E7_7_8_3 }, TEMPLATE_DRAFT),
    effect: proposed({ none: "no reading says whether anyone acted on what a study found" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SendInsightsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: WorkforceInsights, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E7_7_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
