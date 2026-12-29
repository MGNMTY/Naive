import { E8_6, E8_6_5_1, E8_6_5_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CommunicationsRequest, DeploymentStandardsDecision, ItAgent, TrainingRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";

const ReleaseVerified = owed("release-verified", "trigger", "an event with no module yet", "a release is verified");

// APQC PCF 8.0, element 20858, name: "Perform service and solution rollout"
// APQC PCF 8.0, element 20858, definition: "Strategizing and executing changes in IT solutions and services. Create a plan for deploying the changes. Communicate with stakeholders about the changes. Administer and implement the changes. Train the resources who will be affected by these changes. Install changes and verify their effect."
// Ours, printed from the slots below, name: "Run the program for bringing people over to a changed IT service"
// Ours, printed from the slots below, definition: "Run the program for bringing people over to a changed IT service, so that the separate work on bringing people over to a changed IT service adds up to one lasting benefit. The benefit it serves is stated by the change request record. The work it holds together is stated by the software release record, a training request that activity 8.6.5.1 raises and a communications request that activity 8.6.5.2 raises. Who takes part is stated by the change request record. The rules it runs by are stated by the deployment standards decision. The money it may use is stated by nothing, because no budget is kept for a single rollout. Whether the benefit comes is seen from the support case record and the service request record. It is changed or ended only by the delegation record. It starts when a release is verified. It reads the change request, support policy, support case, team plan, service request and training plan records. The IT agent performs it. It writes the software release and training record records. It raises a communications request and a training request."
export const e8_6_5: Element = {
  id: "8.6.5", level: 3, parent: E8_6,
  pcf_id: 20858,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: SoftwareRelease, words: "bringing people over to a changed IT service" }, {
    benefit: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    work: proposed([{ record: SoftwareRelease }, { request: TrainingRequest, raised_by: E8_6_5_1 }, { request: CommunicationsRequest, raised_by: E8_6_5_2 }], TEMPLATE_DRAFT),
    members: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    rules: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no budget is kept for a single rollout" }, TEMPLATE_DRAFT),
    progress: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    ends: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SoftwareRelease, type: "stored", place: "inside" },
    { record: CommunicationsRequest, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: TrainingRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: TrainingPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ReleaseVerified }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
