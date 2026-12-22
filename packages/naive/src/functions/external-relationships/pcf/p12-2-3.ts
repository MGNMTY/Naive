// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_2, E12_2_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { RelationshipReviewComputation } from "../../metamodel/owed-computations.ts";
import { JoinKeepOrLeaveDecision } from "../../metamodel/owed-decisions.ts";
import { Relationship, RelationshipReview, StakeholderAgreement, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { MembershipAgreementAndFeeRequest } from "../../metamodel/owed-requests.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { MembershipRenewalDue, MembershipReviewFailed, TradeGroupProposed } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";

// APQC PCF 8.0, element 11040, name: "Manage relations with trade or industry groups"
// APQC PCF 8.0, element 11040, definition: "Managing relations with organizations established and financed by businesses that operate in a specific industry. Participate in public relations actions such as lobbying and publishing, advertising, education, and political donations."
export const e12_2_3: Element = {
  id: "12.2.3", level: 3, parent: E12_2,
  pcf_id: 11040,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: RelationshipReview, type: "computed", place: "inside", by: RelationshipReviewComputation },
    { record: JoinKeepOrLeaveDecision, type: "stored", place: "inside" },
    { record: MembershipAgreementAndFeeRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: StakeholderAgreement, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TradeGroupProposed },
    { kind: "schedule", ref: MembershipRenewalDue },
    { kind: "event", ref: MembershipReviewFailed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12879, name: "Evaluate the requirements for strategic relationships"
// APQC PCF 8.0, element 12879, definition: "Determining the requirements to enter in to an agreement with trade or industry agencies. Discover what activities or processes can be conducted to provide the best mutual outcome."
export const e12_2_3_1: Element = {
  id: "12.2.3.1", level: 4, parent: E12_2_3,
  pcf_id: 12879,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: JoinKeepOrLeaveDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E12_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide the best mutual outcome", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12880, name: "Monitor the success of the partnerships"
// APQC PCF 8.0, element 12880, definition: "Analyzing current relationships with trade and industry groups. Ensure that the partnership in successful and make modifications where needed."
export const e12_2_3_2: Element = {
  id: "12.2.3.2", level: 4, parent: E12_2_3,
  pcf_id: 12880,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RelationshipReview, type: "computed", place: "inside", by: RelationshipReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12881, name: "Extend or change the relationships"
// APQC PCF 8.0, element 12881, definition: "Providing additional information or inclusion for third party trade or industry entities; or changing existing parameters to modify the current relationship. Communicate and execute changes."
export const e12_2_3_3: Element = {
  id: "12.2.3.3", level: 4, parent: E12_2_3,
  pcf_id: 12881,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("extend", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: MembershipAgreementAndFeeRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: RelationshipReview, place: "inside" },
    { record: JoinKeepOrLeaveDecision, place: "inside" },
    { record: StakeholderAgreement, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E12_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to modify the current relationship", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: hole("not derived yet"),
};
