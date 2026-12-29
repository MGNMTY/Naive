import { E8_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BuildOrBuyDecision, ItAgent } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20789, name: "Establish service component criteria"
// APQC PCF 8.0, element 20789, definition: "Establishing standards for selection of IT service components."
// Ours, printed from the slots below, name: "Set each requirement of a software part worth buying or reusing"
// Ours, printed from the slots below, definition: "Set each requirement of a software part worth buying or reusing, so that whoever makes a software part worth buying or reusing, and whoever checks it, mean the same thing by done. What must hold is stated by the build or buy decision. Where it comes from is stated by the requirement record, the constraints record and the architecture principle record. What must meet it is stated by the connection record. By when it must hold is stated by nothing, because the test applies each time a part is chosen, and so has no date. That it holds is shown by the connection record. It is changed or dropped only by the decision rights record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the requirement, constraints and architecture principle records. It is held to the decision rights record. The IT agent performs it. It writes the request record. It records the build or buy decision."
export const e8_5_1_4: Element = {
  id: "8.5.1.4", level: 4, parent: E8_5_1,
  pcf_id: 20789,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: BuildOrBuyDecision, words: "a software part worth buying or reusing" }, {
    must_hold: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Requirement }, { record: Constraints }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "the test applies each time a part is chosen, and so has no date" }, TEMPLATE_DRAFT),
    check: proposed({ record: Connection }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BuildOrBuyDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
