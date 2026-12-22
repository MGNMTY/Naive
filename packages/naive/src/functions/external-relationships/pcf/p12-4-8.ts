// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E12_4, E12_4_8 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { RequestTemplate } from "../../metamodel/head-nouns.ts";
import { LegalMatter } from "../../../records/types/legal-matter.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LegalQuestionRequest = owed("legal-question", "request", "a request kind with no module yet", "legal question");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const LegalQuestionRouted = owed("legal-question-routed", "trigger", "a request with no module yet", "a legal question is routed to External relationships");

// APQC PCF 8.0, element 11051, name: "Provide legal advice/counseling"
// APQC PCF 8.0, element 11051, definition: "Providing legal advice concerning the substance or procedure of a law in relation to a particular situation."
// Ours, printed from the slots below, name: "Answer each request for legal advice"
// Ours, printed from the slots below, definition: "Answer each request for legal advice, so that whoever asks for legal advice gets a fair answer in time. Who asks is stated by a legal question request that process 12.4.8 raises. What is asked is stated by a legal question request that process 12.4.8 raises. What entitles them to it is stated by nothing, because no rule says who may ask a legal question. Who may answer it is stated by the legal matter record. By when it is answered is stated by nothing, because no record holds the date a legal question must be answered by. The answer, and why, is stated by the legal matter record. It starts when a legal question is routed to External relationships. It reads the obligation, risk, legal matter and policy records. The external relationships agent performs it. It raises a legal question request."
export const e12_4_8: Element = {
  id: "12.4.8", level: 3, parent: E12_4,
  pcf_id: 11051,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.5), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: LegalMatter, words: "legal advice" }, {
    asker: proposed({ request: LegalQuestionRequest, raised_by: E12_4_8 }, TEMPLATE_DRAFT),
    asked: proposed({ request: LegalQuestionRequest, raised_by: E12_4_8 }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "no rule says who may ask a legal question" }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record holds the date a legal question must be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LegalQuestionRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: LegalMatter, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: LegalQuestionRouted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
