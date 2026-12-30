import { E8_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ServiceManagementStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20676, name: "Identify IT service operating and process requirements"
// APQC PCF 8.0, element 20676, definition: "Identifying operating and process requirement for designing, delivering, managing, and improving the way information technology be used in the organization."
// Ours, printed from the slots below, name: "Identify each requirement of the processes behind each IT service"
// Ours, printed from the slots below, definition: "Identify each requirement of the processes behind each IT service, so that whoever makes the processes behind each IT service, and whoever checks it, mean the same thing by done. What must hold is stated by the service management strategy decision. Where it comes from is stated by the service record and the support policy record. What must meet it is stated by the process record. By when it must hold is stated by the service management strategy decision. That it holds is shown by the process record. It is changed or dropped only by the decision rights record. It starts when the goal record is written. It reads the service, process, support policy and goal records. It is held to the decision rights and venture phase records. The IT agent performs it. It writes the service, requirement and request records. It records the service management strategy decision."
export const e8_2_4_2: Element = {
  id: "8.2.4.2", level: 4, parent: E8_2_4,
  pcf_id: 20676,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Process, words: "the processes behind each IT service" }, {
    must_hold: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Service }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Process }, TEMPLATE_DRAFT),
    due: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    check: proposed({ record: Process }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceManagementStrategyDecision, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Process, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
