import { E13_3_2 } from "../../../capabilities/handles.ts";
import { E8_5, E8_5_4_1, E8_6_5 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../records/types/instruction-file.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { VersionScope } from "../../../../records/types/version-scope.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const SolutionArchitectureDecided = owed("solution-architecture-decided", "trigger", "an event with no module yet", "a solution architecture is decided");
const RequirementScheduled = owed("requirement-scheduled", "trigger", "an event with no module yet", "a requirement is scheduled");

// APQC PCF 8.0, element 20808, name: "Execute IT service/solution creation and testing"
// APQC PCF 8.0, element 20808, definition: "Understanding customer requirements. Design the IT services and solutions based on the requirements. Develop components for providing the requirements. Train resources to provide support. Test the IT services and solutions in advance. Confirm the customer experience post-sale."
// Ours, printed from the slots below, name: "Carry out the project for new or improved software"
// Ours, printed from the slots below, definition: "Carry out the project for new or improved software, so that new or improved software is finished once, on time, for what was agreed. What it makes is stated by a change request that activity 8.5.4.1 raises. What is in it and out of it is stated by the version scope record. When it starts and ends is stated by the requirement record. The money and hours it may use are stated by the budget record. Who works on it is stated by the team plan record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the product, requirement, bug, architecture principle, instruction file, venture data model and version scope records. The IT agent performs it. It writes the handoff, change request and request records. It raises a change request."
export const e8_5_4: Element = {
  id: "8.5.4", level: 3, parent: E8_5,
  pcf_id: 20808,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Product, words: "new or improved software" }, {
    result: proposed({ request: ChangeAsked, raised_by: E8_5_4_1 }, TEMPLATE_DRAFT),
    scope: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    dates: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    people: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangeAsked, type: "stored", place: "inside" },
    { record: Handoff, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: VersionScope, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SolutionArchitectureDecided },
    { kind: "event", ref: RequirementScheduled },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E8_6_5,"kind":"input"},{"to":E13_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
