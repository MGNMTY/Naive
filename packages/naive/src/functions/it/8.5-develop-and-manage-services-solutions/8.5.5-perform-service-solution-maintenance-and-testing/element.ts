import { E8_5 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ActivityAssignments } from "../../../../records/types/activity-assignments.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../records/types/instruction-file.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const BugAssignedToSolution = owed("bug-assigned-to-solution", "trigger", "an event with no module yet", "a bug is assigned to a solution");
const SupportCaseAssignedToSolution = owed("support-case-assigned-to-solution", "trigger", "an event with no module yet", "a support case is assigned to a solution");

// APQC PCF 8.0, element 20817, name: "Perform service/solution maintenance and testing"
// APQC PCF 8.0, element 20817, definition: "Engaging in all aspects of service/solution maintenance and testing includes all preventative, routine, and corrective activates. Ensure that IT service/solution are functioning properly and regulations where applicable."
// Ours, printed from the slots below, name: "Run the program for keeping software in working order"
// Ours, printed from the slots below, definition: "Run the program for keeping software in working order, so that the separate work on keeping software in working order adds up to one lasting benefit. The benefit it serves is stated by the service level record. The work it holds together is stated by the bug record and the support case record. Who takes part is stated by the activity assignments record. The rules it runs by are stated by the instruction file record. The money it may use is stated by the budget record. Whether the benefit comes is seen from the bug record. It is changed or ended only by the decision rights record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the bug, support case, product and configuration item records. The IT agent performs it. It writes the handoff, change request and request records. It raises a change request."
export const e8_5_5: Element = {
  id: "8.5.5", level: 3, parent: E8_5,
  pcf_id: 20817,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Bug, words: "keeping software in working order" }, {
    benefit: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    work: proposed([{ record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    members: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    rules: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ record: Bug }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangeAsked, type: "stored", place: "inside" },
    { record: Handoff, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BugAssignedToSolution },
    { kind: "event", ref: SupportCaseAssignedToSolution },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
