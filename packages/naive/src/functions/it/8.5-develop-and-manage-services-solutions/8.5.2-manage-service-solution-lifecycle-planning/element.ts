import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_5 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ItAgent, SolutionLifecycleDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const SolutionAdopted = owed("solution-adopted", "trigger", "an event with no module yet", "a solution is adopted");
const EndOfLifeNoticeArrived = owed("end-of-life-notice-arrived", "trigger", "an event with no module yet", "a notice of end of life arrives");

// APQC PCF 8.0, element 20793, name: "Manage service/solution lifecycle planning"
// APQC PCF 8.0, element 20793, definition: "Executing life-cycle planning for IT services and solutions. Develop new requirements and feature-function enhancements. Create and design a life cycle plan that addresses the current and future state of IT services and solutions."
// Ours, printed from the slots below, name: "Keep the plan for each software solution from adoption to retirement"
// Ours, printed from the slots below, definition: "Keep the plan for each software solution from adoption to retirement, so that those who work on each software solution from adoption to retirement reach one result by a date, and each knows their part. The result it is meant to reach is stated by the solution lifecycle decision. The work that gets there is stated by the solution lifecycle decision. Who does each part is stated by the configuration item record. By when each part is done is stated by the solution lifecycle decision. The money and hours it may use are stated by the spend register record. What it takes for granted is stated by nothing, because no record says what the plan for a software solution takes for granted. Whether it is on course is seen from the connection record. It is approved only by the decision rights record. It starts when a solution is adopted or a notice of end of life arrives. It reads the product, product capability, connection, spend register, requirement and budget records. It is held to the decision rights record. The IT agent performs it. It writes the connection, service, decision record, project, configuration item and request records. It records the solution lifecycle decision."
export const e8_5_2: Element = {
  id: "8.5.2", level: 3, parent: E8_5,
  pcf_id: 20793,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: SolutionLifecycleDecision, words: "each software solution from adoption to retirement" }, {
    result: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    work: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    who: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    dates: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for a software solution takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Connection }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SolutionLifecycleDecision, type: "stored", place: "inside" },
    { record: Connection, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: ConfigurationItem, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SolutionAdopted },
    { kind: "event", ref: EndOfLifeNoticeArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
