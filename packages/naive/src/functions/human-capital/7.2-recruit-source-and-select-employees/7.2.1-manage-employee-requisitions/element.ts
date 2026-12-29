import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_5, E13_6_6, E13_8_5 } from "../../../capabilities/handles.ts";
import { E7_2, E7_2_2, E7_2_4, E7_7_7, E7_7_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RequestTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { HumanCapitalAgent, PublishPostingRequest, StaffingAlignment, StaffingAlignmentComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { InternalTerms } from "../../../../records/types/internal-terms.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Relationship } from "../../../../records/types/relationship.record.ts";
import { Role } from "../../../../records/types/role.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { JobRequisition } from "../../../../records/types/job-requisition.record.ts";

const PersonSeatOpened = owed("person-seat-opened", "trigger", "an event with no module yet", "the team plan opens a person seat");

// APQC PCF 8.0, element 10439, name: "Manage employee requisitions"
// APQC PCF 8.0, element 10439, definition: "Handling the requirements for new employees. Create and open job requisitions by clearly defining the job descriptions. Post these requirements internally and externally, and modify them as appropriate. Manage the dates of the whole requisition process."
// Ours, printed from the slots below, name: "Manage each request for a new employee"
// Ours, printed from the slots below, definition: "Manage each request for a new employee, so that whoever asks for a new employee gets a fair answer in time. Who asks is stated by the job requisition record. What is asked is stated by the job requisition record. What entitles them to it is stated by the team plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the job requisition record. The answer, and why, is stated by the job requisition record. It starts when the team plan opens a person seat. It reads the team plan, role, budget and money summary records. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It writes the job requisition and relationship records. It raises a request to publish posting. It computes staffing alignment."
export const e7_2_1: Element = {
  id: "7.2.1", level: 3, parent: E7_2,
  pcf_id: 10439,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: JobRequisition, words: "a new employee" }, {
    asker: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    asked: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    entitled: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    answer: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JobRequisition, type: "stored", place: "inside" },
    { record: StaffingAlignment, type: "computed", place: "inside", by: StaffingAlignmentComputation },
    { record: PublishPostingRequest, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Role, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: InternalTerms, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: PersonSeatOpened }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_2_2,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E7_2_4,"kind":"input"},{"to":E13_6_5,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
