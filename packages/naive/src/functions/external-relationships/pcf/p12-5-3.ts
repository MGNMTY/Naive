// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_5, E12_5_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ProgramTemplate } from "../../metamodel/head-nouns.ts";
import { AdvocacyPosition } from "../../../records/types/advocacy-position.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CivicSpendRequest = owed("civic-spend", "request", "a request kind with no module yet", "civic spend");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CivicProgramSupportRequested = owed("civic-program-support-requested", "trigger", "a request with no module yet", "a civic program asks for support");
const PoliticalRiskRecorded = owed("political-risk-recorded", "trigger", "an event with no module yet", "a political risk in a region is recorded");

// APQC PCF 8.0, element 11068, name: "Promote political stability"
// APQC PCF 8.0, element 11068, definition: "Promoting political security and stability in the regions where the organization conducts business. Encourage political stability in the regions where the organization operates. Support civic programs, citizen engagement, connection platforms, etc."
// Ours, printed from the slots below, name: "Run the program for political stability where the business works"
// Ours, printed from the slots below, definition: "Run the program for political stability where the business works, so that the separate work on political stability where the business works adds up to one lasting benefit. The benefit it serves is stated by the goal record and the values record. The work it holds together is stated by the advocacy position record. Who takes part is stated by the advocacy position record. The rules it runs by are stated by the publication policy record and the obligation record. The money it may use is stated by the advocacy position record and a civic spend request that process 12.5.3 raises. Whether the benefit comes is seen from the risk record. It is changed or ended only by the decision rights record. It starts when a political risk in a region is recorded or a civic program asks for support. It reads the risk, obligation, goal and values records. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the advocacy position record. It raises a civic spend request."
export const e12_5_3: Element = {
  id: "12.5.3", level: 3, parent: E12_5,
  pcf_id: 11068,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.59), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: AdvocacyPosition, words: "political stability where the business works" }, {
    benefit: proposed([{ record: Goal }, { record: Values }], TEMPLATE_DRAFT),
    work: proposed({ record: AdvocacyPosition }, TEMPLATE_DRAFT),
    members: proposed({ record: AdvocacyPosition }, TEMPLATE_DRAFT),
    rules: proposed([{ record: PublicationPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    cost: proposed([{ record: AdvocacyPosition }, { request: CivicSpendRequest, raised_by: E12_5_3 }], TEMPLATE_DRAFT),
    progress: proposed({ record: Risk }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AdvocacyPosition, type: "stored", place: "inside" },
    { record: CivicSpendRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Values, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PoliticalRiskRecorded },
    { kind: "request", ref: CivicProgramSupportRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
