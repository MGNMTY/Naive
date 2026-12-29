import { E8_5_3, E8_5_3_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ArchitectureConformanceComputation, ItAgent, SolutionArchitectureDecision } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../../records/types/instruction-file.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20804, name: "Promote adoption of existing service/solution architecture"
// APQC PCF 8.0, element 20804, definition: "Encouraging acceptance of existing IT service/solution architecture in the organization."
// Ours, printed from the slots below, name: "Spread the communication about the software design already in place"
// Ours, printed from the slots below, definition: "Spread the communication about the software design already in place, so that the people the software design already in place matters to know what they need to know, in time to use it. Whom it is for is stated by the instruction file record. What it says is stated by the architecture principle record and the solution architecture decision. In whose name it is sent is stated by nothing, because no record says in whose name the present design is recommended. Where and when it reaches them is stated by the instruction file record. What it changed is seen from architecture conformance, which activity 8.5.3.7 computes. It goes out only once approved by the decision rights record. It starts when the configuration item record is written. It reads the architecture principle, configuration item, product, team plan and policy exception records. It is held to the decision rights record. The IT agent performs it. It writes the project stakeholder register and request records. It records the solution architecture decision."
export const e8_5_3_5: Element = {
  id: "8.5.3.5", level: 4, parent: E8_5_3,
  pcf_id: 20804,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("spread", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ArchitecturePrinciple, words: "the software design already in place" }, {
    audience: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    message: proposed([{ record: ArchitecturePrinciple }, { decision: SolutionArchitectureDecision }], TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name the present design is recommended" }, TEMPLATE_DRAFT),
    channel: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    effect: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SolutionArchitectureDecision, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: PolicyException, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
