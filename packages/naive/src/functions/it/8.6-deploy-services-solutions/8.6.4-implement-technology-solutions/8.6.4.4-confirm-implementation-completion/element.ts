import { E8_6_4, E8_7_6_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, OperationsHealthComputation } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { SystemTest } from "../../../../../records/types/system-test.record.ts";

// APQC PCF 8.0, element 20852, name: "Confirm implementation completion"
// APQC PCF 8.0, element 20852, definition: "Confirming the completion of IT implementation."
// Ours, printed from the slots below, name: "Make the assessment of a newly connected outside system"
// Ours, printed from the slots below, definition: "Make the assessment of a newly connected outside system, so that whether a newly connected outside system is good enough is known from evidence, and something is done about it. What is looked at is stated by the connection record. It is held against the change request record. The evidence is stated by operations health, which activity 8.7.6.1 computes. What was found is stated by the connection record. Who judges is stated by the team plan record. What is done about it is stated by the connection record. It starts when an approved change's window opens. It reads the change request and connection records. It is held to the decision rights record. The IT agent performs it. It writes the connection and system test records."
export const e8_6_4_4: Element = {
  id: "8.6.4.4", level: 4, parent: E8_6_4,
  pcf_id: 20852,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Connection, words: "a newly connected outside system" }, {
    of: proposed({ record: Connection }, TEMPLATE_DRAFT),
    against: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: OperationsHealthComputation, from: E8_7_6_1 }, TEMPLATE_DRAFT),
    found: proposed({ record: Connection }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }, { record: SystemTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
