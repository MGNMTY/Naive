import { BUSINESS } from "../../../../core/element-id.ts";
import { E13, E13_1, E13_1_1_4 } from "../../handles.ts";
import { E6_3_2 } from "../../../customer-service/handles.ts";
import { E9_2_1, E9_2_3, E9_6_1, E9_6_2 } from "../../../finance/handles.ts";
import { E3_5_4, E3_5_6 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { Governance } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_3_3 } from "../../../products/handles.ts";
import { E5_4_2 } from "../../../service-delivery/handles.ts";
import { AmendmentDecision, CapabilitiesAgent, GovernanceApproachDecision, ImprovementMethodDecision, IntakeFinished, ProcessGovernanceReview, ProcessGovernanceReviewComputation } from "../../../shared/owed.ts";
import { E4_3_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { ElementRetirement } from "../../../../records/types/element-retirement.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Values } from "../../../../records/types/values.record.ts";

const ProcessWithoutOwner = owed("process-without-owner", "trigger", "an event with no module yet", "a process has no owner");
const ProcessGovernanceReviewDue = owed("process-governance-review-due", "trigger", "a schedule with no module yet", "the process governance review falls due");

// APQC PCF 8.0, element 16379, name: "Establish and maintain process management governance"
// APQC PCF 8.0, element 16379, definition: "Defining and managing the organization's approach to governing business process management. Establish and manage tools to support the governance process. Assign ownership for all business processes. Perform activities to administer the governing process."
// Ours, printed from the slots below, name: "Establish the governance of how the business runs its processes"
// Ours, printed from the slots below, definition: "Establish the governance of how the business runs its processes, so that decisions about how the business runs its processes are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the governance approach decision, the amendment to the process framework decision and the improvement method decision. Who holds each decision is stated by the decision rights record and the delegation record. Each decision is held to the values record. Whether the rules are kept is seen from process governance review, which activity 13.1.1.4 computes. A broken rule is answered by nothing, because the design names no answer to a process with no owner or a late review. The governance itself changes only by the governance approach decision. It starts when the intake of a new business is finished, a process has no owner or the process governance review falls due. It reads the process, element retirement, people and team plan records. It is held to the decision rights, delegation and values records. The capabilities agent performs it. It writes the process, metric, request, knowledge article and metric reading records. It records the governance approach decision. It computes process governance review."
export const e13_1_1: Element = {
  id: "13.1.1", level: 3, parent: E13_1,
  pcf_id: 16379,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: Process, words: "how the business runs its processes" }, {
    decisions: proposed([{ decision: GovernanceApproachDecision }, { decision: AmendmentDecision }, { decision: ImprovementMethodDecision }], TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    rules: proposed({ record: Values }, TEMPLATE_DRAFT),
    watching: proposed({ computed: ProcessGovernanceReviewComputation, from: E13_1_1_4 }, TEMPLATE_DRAFT),
    remedy: proposed({ none: "the design names no answer to a process with no owner or a late review" }, TEMPLATE_DRAFT),
    amendment: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Process, type: "stored", place: "inside" },
    { record: GovernanceApproachDecision, type: "stored", place: "inside" },
    { record: ProcessGovernanceReview, type: "computed", place: "inside", by: ProcessGovernanceReviewComputation },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
    { ref: Values, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: ProcessWithoutOwner },
    { kind: "schedule", ref: ProcessGovernanceReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support the governance process", DEFINITION_CUE, 0.73, ["grounded"]),
  arrows: proposed([{"to":E3_5_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E9_6_1,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E6_3_2,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_2_3,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E9_6_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
