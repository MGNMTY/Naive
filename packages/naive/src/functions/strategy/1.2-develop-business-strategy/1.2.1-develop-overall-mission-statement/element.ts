import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_6 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { MissionTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CommunicateMissionRequest, StakeholderProfile, StrategyAgent } from "../../../shared/owed.ts";
import { E1_2 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Mission } from "../../../../records/types/mission.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";
import { Values } from "../../../../records/types/values.record.ts";
import { Venture } from "../../../../records/types/venture.record.ts";
import { Vision } from "../../../../records/types/vision.record.ts";

const VentureGoal = owed("venture-goal", "record-type", "the function views name it; its schema is not built");
const VisionAccepted = owed("vision-accepted", "trigger", "an event with no module yet", "the vision is accepted");
const StrategyDocumentOpened = owed("strategy-document-opened", "trigger", "an event with no module yet", "the founder opens the business strategy document");

// APQC PCF 8.0, element 10037, name: "Develop overall mission statement"
// APQC PCF 8.0, element 10037, definition: "Establishing an overarching, compact statement that concisely underscores the mission of the organization. Define and communicate a clear and succinct mission statement, which encapsulates how the organization aims to proceed in order to Establish a strategic vision [10020]. Solicit critical inputs from senior management and strategy executives, and collaborate with marketing or personnel from allied functions."
// Ours, printed from the slots below, name: "Develop and share the mission of the business"
// Ours, printed from the slots below, definition: "Develop and share the mission of the business, so that anyone in the business can tell what is their work and what is not. Whom it serves is stated by the mission record. What it does for them is stated by the mission record. Why that matters is stated by the mission record. What it rules out is stated by the values record. It is settled, and changed, only by the decision rights record. It starts when the vision is accepted or the founder opens the business strategy document. It reads the venture goal, vision, validation problem, stakeholder profile, constraints and product records. It is held to the decision rights record. The strategy agent performs it. It writes the mission and values records. It raises a request to communicate mission."
export const e1_2_1: Element = {
  id: "1.2.1", level: 3, parent: E1_2,
  pcf_id: 10037,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop and share", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MissionTemplate, { of: Venture, words: "the business" }, {
    for: proposed({ record: Mission }, TEMPLATE_DRAFT),
    does: proposed({ record: Mission }, TEMPLATE_DRAFT),
    why: proposed({ record: Mission }, TEMPLATE_DRAFT),
    not: proposed({ record: Values }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Mission, type: "stored", place: "inside" },
    { record: Values, type: "stored", place: "inside" },
    { record: CommunicateMissionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: VentureGoal, place: "inside" },
    { record: Vision, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: VisionAccepted },
    { kind: "event", ref: StrategyDocumentOpened },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_6,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
