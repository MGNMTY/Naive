import { E8_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { Governance } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, PolicyExceptionRequest } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../../records/types/instruction-file.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20792, name: "Establish development standards exception governance"
// APQC PCF 8.0, element 20792, definition: "Creating standards and procedures for developing IT services/solutions outside of defined business parameters."
// Ours, printed from the slots below, name: "Set up the governance of software built outside the usual standards"
// Ours, printed from the slots below, definition: "Set up the governance of software built outside the usual standards, so that decisions about software built outside the usual standards are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the policy exception record. Who holds each decision is stated by the decision rights record. Each decision is held to the instruction file record and the architecture principle record. Whether the rules are kept is seen from the policy exception record. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when the instruction file record is written. It reads the architecture principle, instruction file, constraints and decision rights records. It is held to the decision rights record. The IT agent performs it. It writes the request and decision rights records. It raises a policy exception request."
export const e8_5_1_7: Element = {
  id: "8.5.1.7", level: 4, parent: E8_5_1,
  pcf_id: 20792,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: PolicyException, words: "software built outside the usual standards" }, {
    decisions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: InstructionFile }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    watching: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: DecisionRights, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
