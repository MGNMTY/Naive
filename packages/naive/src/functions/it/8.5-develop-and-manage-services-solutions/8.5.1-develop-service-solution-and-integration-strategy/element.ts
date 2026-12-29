import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_5 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BuildOrBuyDecision, BusinessCaseDecided, IntakeFinished, ItAgent, PolicyExceptionRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../records/types/instruction-file.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ToolRequested = owed("tool-requested", "trigger", "a request with no module yet", "a tool is asked for");

// APQC PCF 8.0, element 20785, name: "Develop service/solution and integration strategy"
// APQC PCF 8.0, element 20785, definition: "Developing service/solution along with creating a strategy that provides a base for delivering service/solution aligned with overall business needs. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct research within the services/solutions field for development and integration."
// Ours, printed from the slots below, name: "Set the strategy for building, buying and joining up software"
// Ours, printed from the slots below, definition: "Set the strategy for building, buying and joining up software, so that the separate choices about building, buying and joining up software pull the same way. The goal it serves is stated by the requirement record and the product record. What stands in the way is stated by the constraints record. The approach chosen is stated by the build or buy decision. What it chooses not to do is stated by the build or buy decision. Why it should work is stated by the product capability record and the spend register record. Whether it works is seen from the connection record. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the product, product capability, requirement, constraints, spend register, architecture principle and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the connection, instruction file, decision record, request and decision rights records. It records the build or buy decision. It raises a policy exception request."
export const e8_5_1: Element = {
  id: "8.5.1", level: 3, parent: E8_5,
  pcf_id: 20785,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: BuildOrBuyDecision, words: "building, buying and joining up software" }, {
    end: proposed([{ record: Requirement }, { record: Product }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    approach: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ProductCapability }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed({ record: Connection }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Connection, type: "stored", place: "inside" },
    { record: InstructionFile, type: "stored", place: "inside" },
    { record: BuildOrBuyDecision, type: "stored", place: "inside" },
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: BusinessCaseDecided },
    { kind: "request", ref: ToolRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
