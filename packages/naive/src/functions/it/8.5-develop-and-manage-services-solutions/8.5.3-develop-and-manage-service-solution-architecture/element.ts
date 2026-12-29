import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_5, E8_5_3_7 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DesignTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ArchitectureConformance, ArchitectureConformanceComputation, ItAgent, PolicyExceptionRequest, SolutionArchitectureDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../records/types/instruction-file.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { ItCalendarEntry } from "../../../../records/types/it-calendar-entry.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";

const SolutionDesigned = owed("solution-designed", "trigger", "an event with no module yet", "a solution is designed");
const SolutionChanged = owed("solution-changed", "trigger", "an event with no module yet", "a solution is changed");

// APQC PCF 8.0, element 20799, name: "Develop and manage service/solution architecture"
// APQC PCF 8.0, element 20799, definition: "Creating the architecture for the IT services and solutions. Assess architecture and business constraints in order to understand integration requirements. Promote existing architecture. Manage exceptions."
// Ours, printed from the slots below, name: "Guide the design of all company software as one whole"
// Ours, printed from the slots below, definition: "Guide the design of all company software as one whole, so that whoever makes all company software as one whole knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the configuration item record and the connection record. How it behaves in use is stated by the solution architecture decision. What it must stay within is stated by the architecture principle record, the constraints record and the budget record. Why this was chosen is stated by the solution architecture decision. That it works is shown by architecture conformance, which activity 8.5.3.7 computes. It is approved only by the decision rights record. It starts when a solution is designed or a solution is changed. It reads the architecture principle, configuration item, constraints, product, requirement, budget, venture data model, spend register, service level, goal, team plan and policy records. It is held to the decision rights record. The IT agent performs it. It writes the connection, instruction file, configuration item, requirement, it calendar entry, decision record, project stakeholder register and request records. It records the solution architecture decision. It raises a policy exception request. It computes architecture conformance."
export const e8_5_3: Element = {
  id: "8.5.3", level: 3, parent: E8_5,
  pcf_id: 20799,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("guide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: SolutionArchitectureDecision, words: "all company software as one whole" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    behaves: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ArchitecturePrinciple }, { record: Constraints }, { record: Budget }], TEMPLATE_DRAFT),
    why: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SolutionArchitectureDecision, type: "stored", place: "inside" },
    { record: Connection, type: "stored", place: "inside" },
    { record: InstructionFile, type: "stored", place: "inside" },
    { record: ArchitectureConformance, type: "computed", place: "inside", by: ArchitectureConformanceComputation },
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
    { record: ConfigurationItem, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
    { record: ItCalendarEntry, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Budget, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: Goal, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SolutionDesigned },
    { kind: "event", ref: SolutionChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("understand integration requirements", DEFINITION_CUE, 0.78, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
