import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_4_3 } from "../../../capabilities/handles.ts";
import { E8_6, E8_6_1_6, E8_6_4, E8_6_5 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_2, E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { DeploymentOutcomes, DeploymentOutcomesComputation, DeploymentStandardsDecision, ItAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { ItCalendarEntry } from "../../../../records/types/it-calendar-entry.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Service } from "../../../../records/types/service.record.ts";

const FirstDeployment = owed("first-deployment", "trigger", "an event with no module yet", "the first deployment");
const DeploymentOutcomesCrossedLine = owed("deployment-outcomes-crossed-line", "trigger", "an event with no module yet", "deployment outcomes cross a line");

// APQC PCF 8.0, element 20825, name: "Develop and manage service/solution deployment strategy"
// APQC PCF 8.0, element 20825, definition: "Creating and implementing a strategy for the deployment of IT service/solution. Define all of the activities that make the IT function available for use. Establish the change policies for IT services and solutions. Define the deployment process, procedures, and tools. Select the most feasible and practical methodologies for the deployment process."
// Ours, printed from the slots below, name: "Develop the strategy for putting IT changes into use"
// Ours, printed from the slots below, definition: "Develop the strategy for putting IT changes into use, so that the separate choices about putting IT changes into use pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the software release record. The approach chosen is stated by the deployment standards decision. What it chooses not to do is stated by the deployment standards decision. Why it should work is stated by the change request record. Whether it works is seen from deployment outcomes, which activity 8.6.1.6 computes. It is settled, and changed, only by the decision rights record. It starts when the first deployment or deployment outcomes cross a line. It reads the process, team plan, software release, change request, connection, configuration item, service and delegation records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the policy, it calendar entry, request and decision rights records. It records the deployment standards decision. It computes deployment outcomes."
export const e8_6_1: Element = {
  id: "8.6.1", level: 3, parent: E8_6,
  pcf_id: 20825,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: ChangeRequest, words: "putting IT changes into use" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    approach: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    progress: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DeploymentStandardsDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: DeploymentOutcomes, type: "computed", place: "inside", by: DeploymentOutcomesComputation },
    { record: ItCalendarEntry, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ChangeRequest, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
    { record: Delegation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FirstDeployment },
    { kind: "event", ref: DeploymentOutcomesCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_6_4,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E13_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
