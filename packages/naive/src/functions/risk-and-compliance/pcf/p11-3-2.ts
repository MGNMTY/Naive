// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_3, E11_3_1, E11_3_2, E11_3_6 } from "./handles.ts";
import { E13_4_1, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { RequestTemplate } from "../../metamodel/head-nouns.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EngageExpertRequest = owed("engage-expert", "request", "a request kind with no module yet", "engage expert");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CorrectiveActionNeedsSkill = owed("corrective-action-needs-skill", "trigger", "an event with no module yet", "a corrective action needs a skill the business lacks");
const FounderAskedForExpert = owed("founder-asked-for-expert", "trigger", "a request with no module yet", "the founder asks for an expert");

// APQC PCF 8.0, element 11202, name: "Contact and confer with experts"
// APQC PCF 8.0, element 11202, definition: "Discussing and soliciting advice from experts for in order to incorporate their suggestion (regarding Create remediation plans [11201])."
// Ours, printed from the slots below, name: "Send each request for an expert's advice on a plan to put harm right"
// Ours, printed from the slots below, definition: "Send each request for an expert's advice on a plan to put harm right, so that whoever asks for an expert's advice on a plan to put harm right gets a fair answer in time. Who asks is stated by a request to engage expert that process 11.3.2 raises. What is asked is stated by a request to engage expert that process 11.3.2 raises and the corrective action record. What entitles them to it is stated by the decision rights record and the publication policy record. Who may answer it is stated by nothing, because no record names the expert until the relationship is made. By when it is answered is stated by nothing, because a request holds the date it was raised and no date for its answer. The answer, and why, is stated by the corrective action record. It starts when a corrective action needs a skill the business lacks or the founder asks for an expert. It reads the corrective action record. It is held to the decision rights and publication policy records. The risk and compliance agent performs it. It writes the corrective action record. It raises a request to engage expert."
export const e11_3_2: Element = {
  id: "11.3.2", level: 3, parent: E11_3,
  pcf_id: 11202,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: EngageExpertRequest, words: "an expert's advice on a plan to put harm right" }, {
    asker: proposed({ request: EngageExpertRequest, raised_by: E11_3_2 }, TEMPLATE_DRAFT),
    asked: proposed([{ request: EngageExpertRequest, raised_by: E11_3_2 }, { record: CorrectiveAction }], TEMPLATE_DRAFT),
    entitled: proposed([{ record: DecisionRights }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    answered_by: proposed({ none: "no record names the expert until the relationship is made" }, TEMPLATE_DRAFT),
    due: proposed({ none: "a request holds the date it was raised and no date for its answer" }, TEMPLATE_DRAFT),
    answer: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CorrectiveAction, type: "stored", place: "inside" },
    { record: EngageExpertRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: CorrectiveAction, place: "inside" }], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CorrectiveActionNeedsSkill },
    { kind: "request", ref: FounderAskedForExpert },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("incorporate their suggestion ( regarding Create remediation plans [ 11201 ] )", DEFINITION_CUE, 0.83),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_8_11,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
