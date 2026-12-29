import { E8_6_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeploymentOutcomes, DeploymentStandardsDecision, Founder } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20829, name: "Define IT change/release standards"
// APQC PCF 8.0, element 20829, definition: "Establishing guidelines for the changed/released IT services and solutions to meet business objectives with optimum utilization."
// Ours, printed from the slots below, name: "Set each requirement of any IT change or release"
// Ours, printed from the slots below, definition: "Set each requirement of any IT change or release, so that whoever makes any IT change or release, and whoever checks it, mean the same thing by done. What must hold is stated by the deployment standards decision. Where it comes from is stated by the policy record. What must meet it is stated by the change request record and the software release record. By when it must hold is stated by the change request record. That it holds is shown by the software release record. It is changed or dropped only by the decision rights record. It starts when the policy record is written. It reads the change request, software release, deployment outcomes, policy and service records. It is held to the decision rights record. The founder performs it. It writes the request record. It records the deployment standards decision."
export const e8_6_1_4: Element = {
  id: "8.6.1.4", level: 4, parent: E8_6_1,
  pcf_id: 20829,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: SoftwareRelease, words: "any IT change or release" }, {
    must_hold: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Policy }, TEMPLATE_DRAFT),
    met_by: proposed([{ record: ChangeRequest }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    due: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    check: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DeploymentStandardsDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: DeploymentOutcomes, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_6_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet business objectives with optimum utilization", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
