// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_2, E12_2_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate } from "../../metamodel/head-nouns.ts";
import { AdvocacyPosition } from "../../../records/types/advocacy-position.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TakeAPositionDecision = owed("take-a-position", "decision", "a decision kind with no module yet", "take a position");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const RegistrationFilingAndSpendRequest = owed("registration-filing-and-spend", "request", "a request kind with no module yet", "registration filing and spend");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AdvocacyPositionReportingPeriodEnded = owed("advocacy-position-reporting-period-ended", "trigger", "a schedule with no module yet", "an advocacy position's reporting period ends");
const AffectingRuleChanging = owed("affecting-rule-changing", "trigger", "an event with no module yet", "a rule that affects the business is changing");
const AffectingRuleProposed = owed("affecting-rule-proposed", "trigger", "an event with no module yet", "a rule that affects the business is proposed");

// APQC PCF 8.0, element 11041, name: "Manage lobby activities"
// APQC PCF 8.0, element 11041, definition: "Managing lobbying activities to affect government policies."
// Ours, printed from the slots below, name: "Make the decision about what the business asks of government"
// Ours, printed from the slots below, definition: "Make the decision about what the business asks of government, so that the choice about what the business asks of government is made once, by the one who may make it, for reasons that can be read later. The question is stated by the advocacy position record. What could be chosen is stated by the take a position decision. The options are judged by the goal record and the values record. What is known about each option is stated by the obligation record, the risk record and the industry anatomy record. Who may decide is stated by the decision rights record. What follows from it is stated by the advocacy position record and a registration filing and spend request that process 12.2.4 raises. It starts when a rule that affects the business is proposed, a rule that affects the business is changing or an advocacy position's reporting period ends. It reads the obligation, risk, industry anatomy, goal, values and relationship records. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the advocacy position record. It records the take a position decision. It raises a registration filing and spend request."
export const e12_2_4: Element = {
  id: "12.2.4", level: 3, parent: E12_2,
  pcf_id: 11041,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: AdvocacyPosition, words: "what the business asks of government" }, {
    question: proposed({ record: AdvocacyPosition }, TEMPLATE_DRAFT),
    options: proposed({ decision: TakeAPositionDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: Values }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Obligation }, { record: Risk }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: AdvocacyPosition }, { request: RegistrationFilingAndSpendRequest, raised_by: E12_2_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AdvocacyPosition, type: "stored", place: "inside" },
    { record: TakeAPositionDecision, type: "stored", place: "inside" },
    { record: RegistrationFilingAndSpendRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Values, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AffectingRuleProposed },
    { kind: "event", ref: AffectingRuleChanging },
    { kind: "schedule", ref: AdvocacyPositionReportingPeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
